import "server-only";
import { createHash, randomInt } from "node:crypto";
import { ObjectId } from "mongodb";
import type { CheckoutRequest, ConfirmInput, OrderCustomer, StartPayment, Totals } from "@/data/checkout";
import { formatPrice } from "@/data/products";
import { getClient, getDb } from "./db";
import {
  checkoutSignatureValid, createRazorpayOrder, fetchOrderPayments, fetchPayment, fetchRazorpayOrder, razorpayKeyId,
  type RazorpayPayment,
} from "./razorpay";
import { loadShopSettings } from "./settings";

/* ── Orders, saved into the admin panel's database ─────────────
   Staff see them under Orders in the admin panel. This mirrors oztro-admin;
   change them together:
   - src/models/Order.ts      the order's shape and defaults
   - src/models/User.ts       the user's shape (a shop customer, not a login)
   - src/lib/orders.ts        createOrder(): prices from the catalogue, the
                              settings' shipping fee and per-order limit
   - src/lib/references.ts    newOrderReference(): OZT-YYMMDD-XXXX, India date

   1. startOrder() works out the total from the database and creates the
      payment session: a Razorpay order, then, in one transaction, the user
      (from the checkout details) and the order, "awaiting_payment".
   2. The customer pays in Razorpay Checkout.
   3. confirmPayment() checks Razorpay's signed reply and the payment, then
      moves the order to "placed". The Razorpay webhook (razorpay-webhook.ts)
      does the same if the customer's browser never gets that far. Both move it only from
      "awaiting_payment", so only one of them does it, and only that one emails staff. */

type Activity = { kind: "note" | "status" | "event"; text?: string; from?: string; to?: string; by: string; at: Date };

type OrderItem = { slug: string; name: string; netWeight: string; qty: number; unitPrice: number | null; lineTotal: number | null };

export type OrderDoc = {
  _id: ObjectId;
  reference: string;
  idempotencyKey?: string;
  /* The user it belongs to, saved in the same transaction */
  userId?: ObjectId;
  status: "awaiting_payment" | "placed" | "confirmed" | "shipped" | "delivered" | "cancelled";
  placedAt: Date;
  source: string;
  items: OrderItem[];
  totals: Totals;
  currency: "INR";
  payment: {
    method: "cod" | "online";
    status: "pending" | "paid" | "failed" | "refunded";
    razorpayOrderId: string;
    razorpayPaymentId: string;
  };
  customer: OrderCustomer;
  shipment: { carrier: string; trackingNumber: string; shippedAt: Date | null };
  activity: Activity[];
  createdAt: Date;
  updatedAt: Date;
  __v: number;
};

/* A shop customer, one per email (oztro-admin/src/models/User.ts). Not a
   login: customers don't sign in. Holds the latest checkout details; each
   order keeps its own copy in `customer`. */
type UserDoc = {
  _id: ObjectId;
  email: string;
  name: string;
  phone: string;
  company: string;
  gstin: string;
  address: { address1: string; address2: string; city: string; state: string; postalCode: string; country: string; countryCode: string };
  lastCheckoutAt: Date;
  createdAt: Date;
  updatedAt: Date;
  __v: number;
};

type ProductDoc = { slug: string; name: string; netWeight?: string; price?: unknown; inStock?: unknown; status: string };

type Refusal = { ok: false; status: 409 | 422 | 503; error: string };

const refuse = (status: Refusal["status"], error: string): Refusal => ({ ok: false, status, error });
const round2 = (n: number) => Math.round(n * 100) / 100;
const paise = (rupees: number) => Math.round(rupees * 100);
const isDuplicateKey = (err: unknown) => (err as { code?: number })?.code === 11000;
const ordersCollection = async () => (await getDb()).collection<OrderDoc>("orders");

/* ── References: OZT-YYMMDD-XXXX, as the admin's newOrderReference() ── */
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/* India date, so an order placed at 1 am IST carries that day's date */
function istYYMMDD(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", year: "2-digit", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return `${get("year")}${get("month")}${get("day")}`;
}

function newOrderReference(date = new Date()) {
  const code = Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `OZT-${istYYMMDD(date)}-${code}`;
}

/* ── 1. Start: save the order and get a Razorpay order to pay ── */
/* For the routes: this call placed the order, so email staff (after replying) */
export type PlacedAlert = { placedNow: boolean; orderId: string; paymentId: string; captured: boolean };

export async function startOrder(r: CheckoutRequest): Promise<({ ok: true; alert?: PlacedAlert } & StartPayment) | Refusal> {
  const settings = await loadShopSettings();
  if (!settings.onlinePayment) {
    return refuse(503, "We aren't taking orders online right now. Please try again later, or send us an enquiry.");
  }

  /* Read fresh, never from the page cache: this is the amount charged */
  const product = await (await getDb())
    .collection<ProductDoc>("products")
    .findOne({ slug: r.productSlug, status: "active" }, { projection: { slug: 1, name: 1, netWeight: 1, price: 1, inStock: 1 } });
  if (!product) return refuse(422, "This product is no longer available.");
  if (product.inStock !== true) return refuse(422, `${product.name} is out of stock.`);
  const price = typeof product.price === "number" && Number.isFinite(product.price) && product.price > 0 ? product.price : null;
  if (price === null) return refuse(422, `${product.name} doesn't have a confirmed price yet. Send us an enquiry instead.`);
  if (r.qty > settings.maxQty) return refuse(422, `At most ${settings.maxQty} per order. For more, send us a bulk enquiry.`);
  if (settings.shippingFee === null) return refuse(422, "The shipping fee isn't confirmed yet. Send us an enquiry instead.");

  const subtotal = round2(price * r.qty);
  const totals = { subtotal, shipping: settings.shippingFee, total: round2(subtotal + settings.shippingFee) };
  if (totals.total !== r.expectedTotal) {
    return refuse(409, "The price has changed since this page loaded. Reload the page to see the new total.");
  }
  if (paise(totals.total) < 100) return refuse(422, "The total is too small to pay online.");

  /* The same details from the same page load are the same order: paying again
     after closing Razorpay's window reuses it instead of leaving another */
  const idempotencyKey =
    "site:" + createHash("sha256").update(JSON.stringify([r.attemptId, r.productSlug, r.qty, totals.total, r.customer])).digest("hex");

  const orders = await ordersCollection();
  const existing = await orders.findOne({ idempotencyKey });
  const order =
    existing ??
    (await createOrderWithUser(r, idempotencyKey, {
      items: [{ slug: product.slug, name: product.name, netWeight: product.netWeight ?? "", qty: r.qty, unitPrice: price, lineTotal: subtotal }],
      totals,
    }));

  if (order.status === "cancelled") return refuse(409, "This order was cancelled. Reload the page to start a new one.");
  if (order.status !== "awaiting_payment") return { ok: true, reference: order.reference, paid: true };

  /* Paying again: if the first try did go through (the page lost track), don't charge twice */
  const settled = order === existing ? await settleIfPaid(order) : null;
  if (settled) return { ok: true, reference: order.reference, paid: true, alert: settled.placedNow ? settled : undefined };

  return {
    ok: true,
    reference: order.reference,
    paid: false,
    razorpay: {
      keyId: razorpayKeyId(),
      orderId: order.payment.razorpayOrderId,
      amount: paise(order.totals.total ?? totals.total),
      currency: "INR",
    },
  };
}

/* ── A new checkout: the payment session and the user, all or nothing ──
   1. The Razorpay order (on Razorpay's side, so outside the database).
   2. One transaction: create the user from the checkout details (or update
      them to these details, if the email is known) and save the order with
      its Razorpay order. Both are saved, or neither is.
   If step 1 fails, nothing is saved. If step 2 fails, the Razorpay order is
   left unused: its id never reaches the customer, so it can't be paid. */
async function createOrderWithUser(
  r: CheckoutRequest,
  idempotencyKey: string,
  priced: { items: OrderItem[]; totals: Totals & { total: number } },
): Promise<OrderDoc> {
  const client = await getClient();
  const db = await getDb();
  const orders = db.collection<OrderDoc>("orders");
  const users = db.collection<UserDoc>("users");
  const c = r.customer;

  for (let attempt = 0; attempt < 3; attempt++) {
    const now = new Date();
    const reference = newOrderReference(now);
    const razorpayOrder = await createRazorpayOrder({
      amount: paise(priced.totals.total),
      receipt: reference,
      notes: { orderRef: reference },
    });

    const order: OrderDoc = {
      _id: new ObjectId(),
      reference,
      idempotencyKey,
      status: "awaiting_payment",
      placedAt: now,
      source: r.source,
      items: priced.items,
      totals: priced.totals,
      currency: "INR",
      payment: { method: "online", status: "pending", razorpayOrderId: razorpayOrder.id, razorpayPaymentId: "" },
      customer: c,
      shipment: { carrier: "", trackingNumber: "", shippedAt: null },
      activity: [{ kind: "event", text: "Checkout started on the website; waiting for online payment", by: "Website", at: now }],
      createdAt: now,
      updatedAt: now,
      __v: 0,
    };

    try {
      await client.withSession((session) =>
        /* Retried by the driver on a transient conflict, e.g. the same customer checking out in two tabs */
        session.withTransaction(async () => {
          const user = await users.findOneAndUpdate(
            { email: c.email },
            {
              $set: {
                name: c.name,
                phone: c.phone,
                company: c.company,
                gstin: c.gstin,
                address: {
                  address1: c.address1, address2: c.address2, city: c.city, state: c.state,
                  postalCode: c.postalCode, country: c.country, countryCode: c.countryCode,
                },
                lastCheckoutAt: now,
                updatedAt: now,
              },
              $setOnInsert: { email: c.email, createdAt: now, __v: 0 },
            },
            { upsert: true, returnDocument: "after", projection: { _id: 1 }, session },
          );
          if (!user) throw new Error("The user wasn't saved");
          order.userId = user._id;
          await orders.insertOne(order, { session });
        }),
      );
      return order;
    } catch (err) {
      if (!isDuplicateKey(err)) throw err;
      /* Rolled back. The same checkout sent twice at once: the other one was saved */
      const saved = await orders.findOne({ idempotencyKey });
      if (saved) return saved;
      /* Otherwise the random reference was taken, or a new user with this email
         was saved at that moment: try again with a fresh reference */
    }
  }
  throw new Error("Could not save the order");
}

/* ── 3. Confirm: check Razorpay Checkout's signed reply ── */
export type Confirmed = { ok: true } & PlacedAlert;

export async function confirmPayment(c: ConfirmInput): Promise<Confirmed | { ok: false; status: 400 | 404; error: string }> {
  const orders = await ordersCollection();
  const order = await orders.findOne({ reference: c.reference, "payment.method": "online" });
  if (!order) return { ok: false, status: 404, error: "Order not found" };

  const notVerified = { ok: false as const, status: 400 as const, error: "The payment couldn't be verified." };
  if (order.payment.razorpayOrderId !== c.razorpayOrderId) return notVerified;
  if (!checkoutSignatureValid(c.razorpayOrderId, c.razorpayPaymentId, c.razorpaySignature)) return notVerified;

  /* The signature proves Razorpay Checkout reported this payment. Razorpay's
     own record adds the amount and whether it's captured. If Razorpay can't
     be reached, the order is placed anyway and the webhook fills that in. */
  const payment = await fetchPayment(c.razorpayPaymentId).catch((err) => {
    console.error(`Payment ${c.razorpayPaymentId} for ${c.reference}: couldn't fetch it from Razorpay:`, err);
    return null;
  });
  if (payment && (payment.order_id !== c.razorpayOrderId || payment.status === "failed" || payment.status === "created")) {
    return notVerified;
  }

  const placedNow = await recordPayment(order, c.razorpayPaymentId, payment);
  return { ok: true, placedNow, orderId: String(order._id), paymentId: c.razorpayPaymentId, captured: payment?.status === "captured" };
}

/* An earlier try was paid but never confirmed here: record it now. null when it wasn't paid, or Razorpay can't say. */
async function settleIfPaid(order: OrderDoc): Promise<PlacedAlert | null> {
  try {
    const rzp = await fetchRazorpayOrder(order.payment.razorpayOrderId);
    if (rzp.status !== "paid") return null;
    const { items } = await fetchOrderPayments(rzp.id);
    const p = items.find((x) => x.status === "captured") ?? items.find((x) => x.status === "authorized");
    if (!p) return null;
    const placedNow = await recordPayment(order, p.id, p);
    return { placedNow, orderId: String(order._id), paymentId: p.id, captured: p.status === "captured" };
  } catch (err) {
    /* Can't tell: let the customer go ahead. Razorpay doesn't take a second payment for a paid order. */
    console.error(`Couldn't check Razorpay order ${order.payment.razorpayOrderId} for ${order.reference}:`, err);
    return null;
  }
}

/* Moves the order from "awaiting_payment" to "placed". Returns true only for
   the call that made the move (the webhook may have done it already). */
async function recordPayment(order: OrderDoc, paymentId: string, payment: RazorpayPayment | null) {
  const orders = await ordersCollection();
  const now = new Date();
  const captured = payment?.status === "captured";
  const total = order.totals.total;

  const entries: Activity[] = [
    {
      kind: "event",
      text: payment
        ? `Payment ${captured ? "received" : "authorized"}: ${formatPrice(payment.amount / 100)} (${paymentId})`
        : `Razorpay Checkout reported a successful payment (${paymentId}); waiting for Razorpay to confirm it`,
      by: "Website",
      at: now,
    },
  ];
  if (payment && total !== null && payment.amount !== paise(total)) {
    entries.push({
      kind: "event",
      text: `Amount paid (${formatPrice(payment.amount / 100)}) doesn't match the order total (${formatPrice(total)}). Check before shipping.`,
      by: "System",
      at: now,
    });
  }

  const moved = await orders.updateOne(
    { _id: order._id, status: "awaiting_payment" },
    {
      $set: {
        status: "placed",
        placedAt: now,
        updatedAt: now,
        "payment.razorpayPaymentId": paymentId,
        ...(captured ? { "payment.status": "paid" as const } : {}),
      },
      $push: { activity: { $each: [...entries, { kind: "status", from: "awaiting_payment", to: "placed", by: "Website", at: now }] } },
    },
  );
  if (moved.modifiedCount === 1) return true;

  /* Already placed (by the webhook, or an earlier confirm): fill in what's missing, never move backwards */
  if (captured) {
    await orders.updateOne({ _id: order._id, "payment.status": { $in: ["pending", "failed"] } }, { $set: { "payment.status": "paid", updatedAt: now } });
  }
  await orders.updateOne({ _id: order._id, "payment.razorpayPaymentId": "" }, { $set: { "payment.razorpayPaymentId": paymentId, updatedAt: now } });
  return false;
}
