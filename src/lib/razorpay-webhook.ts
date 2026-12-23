import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { ObjectId } from "mongodb";
import { formatPrice } from "@/data/products";
import { getDb } from "./db";
import type { OrderDoc, PlacedAlert } from "./order-store";

/* ── Razorpay webhooks (POST /api/webhooks/razorpay) ───────────
   RAZORPAY_WEBHOOK_SECRET  the secret entered with the webhook in Razorpay
                            Dashboard → Account & Settings → Webhooks.
   Razorpay signs the raw body with it (HMAC-SHA256, hex) in
   X-Razorpay-Signature. Each delivery carries X-Razorpay-Event-Id; a retried
   delivery repeats it and is ignored.

   Each payment is recorded in `payments` (oztro-admin/src/models/Payment.ts,
   where staff see it) and on its order. A payment that came in for an order
   still "awaiting_payment" places it, for customers who closed the page
   before /api/orders/confirm ran; that path does the same, and the
   conditional update means only one of them does it and emails staff.

   A payment is matched to an order only by its Razorpay order id, which this
   site's server created and stored on the order. Never by the payment's
   notes: the customer's browser can set those. */

export const webhookSecret = () => process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || "";

export function webhookSignatureValid(raw: string, signature: string, secret: string) {
  const expected = Buffer.from(createHmac("sha256", secret).update(raw).digest("hex"));
  const given = Buffer.from(signature.trim());
  return expected.length === given.length && timingSafeEqual(expected, given);
}

const RAZORPAY_STATUSES = ["created", "authorized", "captured", "failed", "refunded"] as const;
type RazorpayStatus = (typeof RAZORPAY_STATUSES)[number];
const isRazorpayStatus = (v: unknown): v is RazorpayStatus => RAZORPAY_STATUSES.includes(v as RazorpayStatus);

/* A Razorpay payment as staff see it: oztro-admin/src/models/Payment.ts.
   Amounts in paise, exactly as Razorpay sends them. */
type PaymentDoc = {
  _id: ObjectId;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  orderRef: string;
  amount: number;
  amountRefunded: number;
  currency: string;
  status: RazorpayStatus;
  method: string;
  email: string;
  contact: string;
  errorDescription: string;
  events: { id: string; event: string; at: Date }[];
  createdAt: Date;
  updatedAt: Date;
  __v: number;
};

type PaymentEntity = {
  id?: string;
  order_id?: string | null;
  amount?: number;
  amount_refunded?: number;
  currency?: string;
  status?: string;
  method?: string;
  email?: string;
  contact?: string | number;
  error_description?: string | null;
  notes?: Record<string, unknown> | unknown[];
};

type WebhookEvent = { event?: string; created_at?: number; payload?: { payment?: { entity?: PaymentEntity } } };

export type WebhookResult = {
  handled: boolean;
  reason?: string;
  matched?: boolean;
  placed?: boolean;
  /* For the route, to email staff once the reply has gone */
  alert?: PlacedAlert;
};

/* Webhooks can arrive out of order: never move a payment back to an earlier state */
const rank: Record<RazorpayStatus, number> = { created: 0, authorized: 1, failed: 1, captured: 2, refunded: 3 };
const str = (v: unknown, max = 200) => (typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "");
const isDuplicateKey = (err: unknown) => (err as { code?: number })?.code === 11000;

export async function handleRazorpayEvent(body: unknown, eventId: string): Promise<WebhookResult> {
  const event = body as WebhookEvent;
  const p = event.payload?.payment?.entity;
  const paymentId = str(p?.id, 64);
  if (!p || !paymentId) return { handled: false, reason: "No payment in this event" };

  const db = await getDb();
  const payments = db.collection<PaymentDoc>("payments");
  const orders = db.collection<OrderDoc>("orders");
  const now = new Date();
  const name = str(event.event, 64) || "Payment update";
  const razorpayOrderId = str(p.order_id, 64);
  const amount = typeof p.amount === "number" && Number.isFinite(p.amount) ? p.amount : 0;
  const incoming: RazorpayStatus = isRazorpayStatus(p.status) ? p.status : "created";
  const notes = p.notes && !Array.isArray(p.notes) ? p.notes : {};

  const order = razorpayOrderId ? await orders.findOne({ "payment.razorpayOrderId": razorpayOrderId }) : null;

  /* ── Record the payment. The event id in the filter makes a repeated
     delivery match nothing; its upsert then hits the unique payment id and
     is skipped. Two first deliveries racing: the loser retries once. */
  let status: RazorpayStatus = incoming;
  for (let attempt = 0; ; attempt++) {
    const existing = await payments.findOne({ razorpayPaymentId: paymentId }, { projection: { status: 1, orderRef: 1, events: 1 } });
    if (eventId && existing?.events?.some((e) => e.id === eventId)) return { handled: false, reason: "Already processed" };
    status = existing && rank[existing.status] > rank[incoming] ? existing.status : incoming;
    try {
      await payments.updateOne(
        eventId ? { razorpayPaymentId: paymentId, "events.id": { $ne: eventId } } : { razorpayPaymentId: paymentId },
        {
          $set: {
            razorpayOrderId,
            /* notes.orderRef only labels an unmatched payment for staff; it never touches an order */
            orderRef: order?.reference || existing?.orderRef || str(notes.orderRef, 40),
            amount,
            currency: str(p.currency, 8) || "INR",
            status,
            method: str(p.method, 40),
            email: str(p.email),
            contact: str(p.contact, 40),
            errorDescription: str(p.error_description, 500),
            updatedAt: now,
          },
          $setOnInsert: { createdAt: now, __v: 0 },
          $max: { amountRefunded: typeof p.amount_refunded === "number" ? p.amount_refunded : 0 },
          $push: { events: { id: eventId, event: name, at: event.created_at ? new Date(event.created_at * 1000) : now } },
        },
        { upsert: true },
      );
      break;
    } catch (err) {
      if (!isDuplicateKey(err)) throw err;
      if (attempt >= 1) return { handled: false, reason: "Already processed" };
    }
  }

  if (!order) return { handled: true, matched: false };

  /* ── Record it on the order ── */
  const entries: OrderDoc["activity"] = [
    { kind: "event", text: `${name}: ${formatPrice(amount / 100)} (${paymentId})`, by: "Razorpay", at: now },
  ];
  const total = order.totals.total;
  if (status === "captured" && total !== null && Math.round(total * 100) !== amount) {
    entries.push({
      kind: "event",
      text: `Amount paid (${formatPrice(amount / 100)}) doesn't match the order total (${formatPrice(total)}). Check before shipping.`,
      by: "System",
      at: now,
    });
  }
  if (status === "captured" && order.status === "cancelled") {
    entries.push({ kind: "event", text: "Payment received for a cancelled order. Refund it in Razorpay, or reinstate the order.", by: "System", at: now });
  }
  await orders.updateOne({ _id: order._id }, { $set: { updatedAt: now }, $push: { activity: { $each: entries } } });

  /* The order's payment status only moves forward, with conditions in the
     filter, so this can't undo what /api/orders/confirm wrote meanwhile */
  if (status === "captured") {
    await orders.updateOne({ _id: order._id, "payment.status": { $in: ["pending", "failed"] } }, { $set: { "payment.status": "paid", updatedAt: now } });
  } else if (status === "refunded") {
    await orders.updateOne({ _id: order._id }, { $set: { "payment.status": "refunded", updatedAt: now } });
  } else if (status === "failed") {
    await orders.updateOne({ _id: order._id, "payment.status": "pending" }, { $set: { "payment.status": "failed", updatedAt: now } });
  }
  /* A failed retry mustn't hide the payment that succeeded */
  await orders.updateOne(
    status === "failed" ? { _id: order._id, "payment.razorpayPaymentId": "" } : { _id: order._id },
    { $set: { "payment.razorpayPaymentId": paymentId } },
  );

  /* Money received (authorized turns into captured on its own with automatic
     capture): a checkout waiting for payment becomes an order to fulfil */
  let placed = false;
  if (status === "captured" || status === "authorized") {
    const moved = await orders.updateOne(
      { _id: order._id, status: "awaiting_payment" },
      {
        $set: { status: "placed", placedAt: now, updatedAt: now },
        $push: { activity: { kind: "status", from: "awaiting_payment", to: "placed", by: "Razorpay", at: now } },
      },
    );
    placed = moved.modifiedCount === 1;
  }
  return {
    handled: true,
    matched: true,
    placed,
    alert: placed ? { placedNow: true, orderId: String(order._id), paymentId, captured: status === "captured" } : undefined,
  };
}
