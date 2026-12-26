/* ── Checkout: the form, its rules and the order totals ────────
   Customers pay online through Razorpay when they order; there is no Cash
   on Delivery. Flow:
   Customers must be signed in (src/data/account.ts): the order's email is
   the one they signed in with.
   1. The browser checks the form (checkoutErrors) and posts it to
      /api/orders, which checks it again (parseCheckout), works out the total
      from the database and saves the order as "awaiting_payment"
      (src/lib/order-store.ts). The reply carries the Razorpay order to pay.
   2. The browser opens Razorpay Checkout. When the payment succeeds it posts
      Razorpay's signed reply to /api/orders/confirm, which verifies it and
      moves the order to "placed" in the admin panel.
   This file has no server code: the checkout page imports it. */

import { getCountry, regions } from "./countries";
import { formatPrice, type Product } from "./products";
import { emailError, formatPhone, phoneError } from "../lib/validation";

/* Default retail limit per product, and the one the Terms quote. The live
   limit is the admin's "most of one product per order" setting. */
export const MAX_QTY = 10;

/* What the customer types, as the form holds it */
export type CheckoutForm = {
  email: string;
  phone: string;
  /* ISO country code */
  country: string;
  name: string;
  company: string;
  gstin: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  notes: string;
};

export const checkoutFields: (keyof CheckoutForm)[] = [
  "email", "phone", "country", "name", "company", "gstin", "address1", "address2", "city", "state", "postalCode", "notes",
];

/* As stored on the order (the admin panel's Order.customer) */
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

export type Totals = { subtotal: number | null; shipping: number | null; total: number | null };

const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

const LIMITS: Partial<Record<keyof CheckoutForm, number>> = {
  name: 120, company: 160, address1: 200, address2: 200, city: 100, state: 100, notes: 1000,
};

/* The form's rules, shared by the browser and /api/orders */
export function checkoutErrors(f: CheckoutForm): Partial<Record<keyof CheckoutForm, string>> {
  const e: Partial<Record<keyof CheckoutForm, string>> = {};
  const india = f.country === "IN";
  const region = regions[f.country];

  e.email = emailError(f.email);
  e.phone = phoneError(f.country, f.phone);
  if (!getCountry(f.country)) e.country = "Select your country";
  if (f.name.trim().length < 2) e.name = "Enter your full name";
  if (india && f.gstin.trim() && !GSTIN.test(f.gstin.trim().toUpperCase())) e.gstin = "Enter a valid 15-character GSTIN";
  if (!f.address1.trim()) e.address1 = "Enter your house number and street";
  if (!f.city.trim()) e.city = "Enter your city";
  if (region && !region.options.includes(f.state)) e.state = `Select your ${region.label.toLowerCase()}`;

  const pc = india ? f.postalCode.replace(/\s/g, "") : f.postalCode.trim();
  if (india && !pc) e.postalCode = "Enter your PIN code";
  else if (india && !/^[1-9]\d{5}$/.test(pc)) e.postalCode = "Enter a 6-digit PIN code";
  else if (!india && pc && !/^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/.test(pc)) e.postalCode = "Enter a valid postal code";

  for (const [k, max] of Object.entries(LIMITS) as [keyof CheckoutForm, number][]) {
    if (!e[k] && f[k].trim().length > max) e[k] = `Use ${max} characters or fewer`;
  }
  for (const k of checkoutFields) if (!e[k]) delete e[k];
  return e;
}

/* The checked form as the order stores it. Only call it on a form that passed checkoutErrors. */
export function toOrderCustomer(f: CheckoutForm): OrderCustomer {
  const c = getCountry(f.country)!;
  const india = c.code === "IN";
  return {
    /* The admin panel stores emails in lower case */
    email: f.email.trim().toLowerCase(),
    phone: formatPhone(c.code, c.dial, f.phone),
    name: f.name.trim(),
    company: f.company.trim(),
    address1: f.address1.trim(),
    address2: f.address2.trim(),
    city: f.city.trim(),
    state: f.state.trim(),
    postalCode: india ? f.postalCode.replace(/\s/g, "") : f.postalCode.trim().toUpperCase(),
    country: c.name,
    countryCode: c.code,
    gstin: india ? f.gstin.trim().toUpperCase() : "",
    notes: f.notes.trim(),
  };
}

/* ── POST /api/orders ── */
export type CheckoutInput = {
  productSlug: string;
  qty: number;
  /* The total the page showed. If the price changed since, the order is refused, not charged differently. */
  expectedTotal: number;
  customer: CheckoutForm;
  /* Random per page load. The same details sent again reuse the same order and Razorpay order. */
  attemptId: string;
  /* Page the order was placed from */
  source: string;
};

export type CheckoutRequest = Omit<CheckoutInput, "customer"> & { customer: OrderCustomer };

export type StartPayment =
  | { reference: string; paid: false; razorpay: { keyId: string; orderId: string; amount: number; currency: "INR" } }
  /* The same checkout was already paid, e.g. a second tab */
  | { reference: string; paid: true };

/* ── POST /api/orders/confirm ── */
export type ConfirmInput = {
  reference: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
};

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const str = (v: unknown) => (typeof v === "string" ? v : "");

/* Server-side check of what the browser sent. `email`: the signed-in customer's, used whatever the form says. */
export function parseCheckout(body: unknown, email: string): { ok: true; request: CheckoutRequest } | { ok: false; error: string } {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const raw = (b.customer && typeof b.customer === "object" ? b.customer : {}) as Record<string, unknown>;
  const form = Object.fromEntries(checkoutFields.map((k) => [k, str(raw[k]).slice(0, 2000)])) as CheckoutForm;
  form.country = form.country.trim().toUpperCase();
  form.email = email;

  const productSlug = str(b.productSlug);
  if (!SLUG.test(productSlug) || productSlug.length > 120) return { ok: false, error: "Unknown product" };
  const qty = b.qty;
  if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > 1000) return { ok: false, error: "Invalid quantity" };
  const expectedTotal = b.expectedTotal;
  if (typeof expectedTotal !== "number" || !Number.isFinite(expectedTotal) || expectedTotal < 0) {
    return { ok: false, error: "Invalid total" };
  }
  const attemptId = str(b.attemptId);
  if (!/^[A-Za-z0-9-]{8,64}$/.test(attemptId)) return { ok: false, error: "Invalid request" };

  const errors = checkoutErrors(form);
  const first = checkoutFields.find((k) => errors[k]);
  if (first) return { ok: false, error: errors[first]! };

  return {
    ok: true,
    request: { productSlug, qty, expectedTotal, customer: toOrderCustomer(form), attemptId, source: str(b.source).slice(0, 500) },
  };
}

export function parseConfirm(body: unknown): { ok: true; input: ConfirmInput } | { ok: false; error: string } {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const input = {
    reference: str(b.reference),
    razorpayOrderId: str(b.razorpayOrderId),
    razorpayPaymentId: str(b.razorpayPaymentId),
    razorpaySignature: str(b.razorpaySignature).toLowerCase(),
  };
  const valid =
    /^OZT-\d{6}-[2-9A-HJ-NP-Z]{4}$/.test(input.reference) &&
    /^order_[A-Za-z0-9]{6,40}$/.test(input.razorpayOrderId) &&
    /^pay_[A-Za-z0-9]{6,40}$/.test(input.razorpayPaymentId) &&
    /^[a-f0-9]{64}$/.test(input.razorpaySignature);
  return valid ? { ok: true, input } : { ok: false, error: "Invalid payment details" };
}

/* ── Totals ── */
const round2 = (n: number) => Math.round(n * 100) / 100;

/* shippingFee in rupees: null shows "To be confirmed"; 0 shows "Free" */
export function orderTotals(product: Pick<Product, "price">, qty: number, shippingFee: number | null): Totals {
  const subtotal = product.price === null ? null : round2(product.price * qty);
  const shipping = shippingFee;
  const total = subtotal === null || shipping === null ? null : round2(subtotal + shipping);
  return { subtotal, shipping, total };
}

/* Money for display: unknown amounts read "To be confirmed" */
export function money(value: number | null, zeroLabel?: string) {
  if (value === null) return "To be confirmed";
  if (value === 0 && zeroLabel) return zeroLabel;
  return formatPrice(value);
}
