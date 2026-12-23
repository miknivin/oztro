import "server-only";
import { ObjectId } from "mongodb";
import { INBOX_EMAIL } from "@/data/inbox";
import { formatPrice } from "@/data/products";
import { getDb } from "./db";
import { MAIL_SETUP, mailConfigured, sendMail } from "./mail";
import type { OrderDoc } from "./order-store";

/* ── Email to staff when an order is paid ──────────────────────
   Sent by whichever side moves the order from "awaiting_payment" to
   "placed": /api/orders/confirm after its payment check, or the Razorpay
   webhook when the customer's browser never got that far. Sent through
   Resend's API (mail.ts).

   ORDER_ALERT_EMAIL  who gets it; several addresses separated by commas.
                      Default: the business inbox (src/data/inbox.ts) */

const recipients = () => process.env.ORDER_ALERT_EMAIL?.trim() || INBOX_EMAIL;
const money = (v: number | null) => (v === null ? "To be confirmed" : formatPrice(v));
const when = (d: Date) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }).format(d);

type AlertOrder = Pick<OrderDoc, "_id" | "reference" | "placedAt" | "items" | "totals" | "customer">;

export function orderAlert(order: AlertOrder, payment: { id: string; captured: boolean }) {
  const c = order.customer;
  const first = order.items[0];
  const opt = (v: string) => v || null;

  const lines: (string | null)[] = [
    `New order ${order.reference}, paid online`,
    `Placed: ${when(order.placedAt)}`,
    "",
    ...order.items.map((i) => `${i.qty} × ${i.name}${i.netWeight ? ` (${i.netWeight})` : ""} @ ${money(i.unitPrice)}`),
    `Subtotal: ${money(order.totals.subtotal)}`,
    `Shipping: ${order.totals.shipping === 0 ? "Free" : money(order.totals.shipping)}`,
    `Total: ${money(order.totals.total)}`,
    "",
    `Payment: Razorpay ${payment.id}, ${payment.captured ? "captured" : "authorized (Razorpay captures it automatically)"}`,
    "",
    "CUSTOMER",
    c.name,
    c.email,
    c.phone,
    "",
    "DELIVER TO",
    opt(c.company),
    c.address1,
    opt(c.address2),
    [c.city, [c.state, c.postalCode].filter(Boolean).join(" ")].filter(Boolean).join(", "),
    c.country,
    c.gstin ? `GSTIN: ${c.gstin}` : null,
    ...(c.notes ? ["", "DELIVERY INSTRUCTIONS", c.notes] : []),
    "",
    "Open Orders in the admin panel to confirm it.",
  ];
  const text = lines.filter((l) => l !== null).join("\n");
  const subject = `New order ${order.reference}: ${first ? `${first.name} × ${first.qty}, ` : ""}${money(order.totals.total)} paid`;
  /* Customer details are untrusted text: escaped, shown as plain text */
  const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<pre style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;white-space:pre-wrap;color:#0f172a">${escaped}</pre>`;
  return { subject, text, html };
}

/* For after(): never throws. A failure is logged and noted on the order, so
   staff can see why no email came. */
export async function alertPlacedOrder(orderId: string, payment: { paymentId: string; captured: boolean }) {
  const orders = (await getDb()).collection<OrderDoc>("orders");
  const _id = new ObjectId(orderId);
  try {
    if (!mailConfigured()) throw new Error(MAIL_SETUP);
    const order = await orders.findOne({ _id }, { projection: { reference: 1, placedAt: 1, items: 1, totals: 1, customer: 1 } });
    if (!order) return;
    const mail = orderAlert(order, { id: payment.paymentId, captured: payment.captured });
    await sendMail({ to: recipients(), ...mail, idempotencyKey: `order-alert/${orderId}` });
  } catch (err) {
    console.error(`Order alert email failed for ${orderId}:`, err);
    await orders
      .updateOne(
        { _id },
        { $push: { activity: { kind: "event", text: "The new-order email to staff couldn't be sent.", by: "System", at: new Date() } } },
      )
      .catch(() => {});
  }
}
