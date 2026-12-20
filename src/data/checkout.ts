/* ── Checkout settings and order helpers ───────────────────────
   An `Order` goes to the inbox as a pre-filled email for now; see inbox.ts.
   The shipping fee comes from the shop settings in MongoDB
   (src/lib/settings.ts); the checkout page passes it in. */

import { makeRef, mailtoHref } from "./inbox";
import { formatPrice, type Product } from "./products";

/* Retail limit per order; larger quantities go through the bulk enquiry desk */
export const MAX_QTY = 10;

export type PaymentMethod = "cod" | "online";

export type OrderCustomer = {
  email: string;
  phone: string;
  name: string;
  company: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  countryCode: string;
  gstin: string;
  notes: string;
};

export type Order = {
  ref: string;
  placedAt: string;
  payment: PaymentMethod;
  items: { slug: string; name: string; netWeight: string; qty: number; unitPrice: number | null }[];
  totals: Totals;
  customer: OrderCustomer;
};

export type Totals = { subtotal: number | null; shipping: number | null; total: number | null };

/* shippingFee in rupees: null shows "To be confirmed"; 0 shows "Free" */
export function orderTotals(product: Product, qty: number, shippingFee: number | null): Totals {
  const subtotal = product.price === null ? null : product.price * qty;
  const shipping = shippingFee;
  const total = subtotal === null || shipping === null ? null : subtotal + shipping;
  return { subtotal, shipping, total };
}

/* Money for display: unknown amounts read "To be confirmed" */
export function money(value: number | null, zeroLabel?: string) {
  if (value === null) return "To be confirmed";
  if (value === 0 && zeroLabel) return zeroLabel;
  return formatPrice(value);
}

export const orderRef = () => makeRef("OZT");

const paymentLabel: Record<PaymentMethod, string> = { cod: "Cash on Delivery", online: "Paid online" };

export function orderText(order: Order) {
  const c = order.customer;
  /* Optional fields left empty become null and are dropped; "" lines are section breaks */
  const opt = (v: string) => v || null;
  const lines: (string | null)[] = [
    `Order ${order.ref}`,
    `Placed: ${new Date(order.placedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`,
    `Payment: ${paymentLabel[order.payment]}`,
    "",
    "ITEMS",
    ...order.items.map(
      (i) => `${i.qty} × ${i.name} (${i.netWeight})${i.unitPrice === null ? "" : ` @ ${formatPrice(i.unitPrice)}`}`,
    ),
    "",
    `Subtotal: ${money(order.totals.subtotal)}`,
    `Shipping: ${money(order.totals.shipping, "Free")}`,
    `Total: ${money(order.totals.total)}`,
    "",
    "CONTACT",
    `Email: ${c.email}`,
    `Phone: ${c.phone}`,
    "",
    "DELIVER TO",
    c.name,
    opt(c.company),
    c.address1,
    opt(c.address2),
    [c.city, [c.state, c.postalCode].filter(Boolean).join(" ")].filter(Boolean).join(", "),
    c.country,
    c.gstin ? `GSTIN: ${c.gstin}` : null,
  ];
  if (c.notes) lines.push("", "DELIVERY INSTRUCTIONS", c.notes);
  return lines.filter((l) => l !== null).join("\r\n");
}

export function orderSubject(order: Order) {
  const first = order.items[0];
  return `New order ${order.ref} — ${first.name} × ${first.qty}`;
}

export const orderMailto = (order: Order) => mailtoHref(orderSubject(order), orderText(order));
