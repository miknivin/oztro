/* ── Customer accounts: shared rules ───────────────────────────
   Customers sign in with a 6-digit code sent to their email (no password)
   and must be signed in to check out. Their account (the admin's User
   record) keeps their details and lists their orders under My account.
   The server side is src/lib/customer-session.ts, customer-auth.ts and
   customer-store.ts. This file has no server code: pages import it. */

import { checkoutErrors, type CheckoutForm, type OrderCustomer } from "./checkout";
import { DEFAULT_COUNTRY, getCountry } from "./countries";
import { digits } from "../lib/validation";

/* The sign-in links and timings live in account-links.ts, which imports
   nothing, so the sign-in pop-up's trigger on every page stays small */
export { SESSION_DAYS, CODE_MINUTES, safeNext, signInHref, SIGNED_IN_HINT } from "./account-links";

/* ── The saved details (the admin's User record, minus internals) ── */
export type SavedAddress = {
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  countryCode: string;
};

export type CustomerProfile = {
  email: string;
  name: string;
  phone: string;
  company: string;
  gstin: string;
  address: SavedAddress;
};

/* ── My details: the checkout's fields without the email (it's the
   sign-in) and the per-order delivery instructions ── */
export type DetailsForm = Omit<CheckoutForm, "email" | "notes">;

export const detailsFields: (keyof DetailsForm)[] = [
  "phone", "country", "name", "company", "gstin", "address1", "address2", "city", "state", "postalCode",
];

/* The checkout's rules, so saved details always pass at checkout */
export function detailsErrors(f: DetailsForm): Partial<Record<keyof DetailsForm, string>> {
  const { email: _e, notes: _n, ...e } = checkoutErrors({ ...f, email: "signed-in@account.local", notes: "" });
  return e;
}

/* Saved phone (+91 98765 43210) back to what the form holds (98765 43210) */
function nationalPhone(countryCode: string, phone: string) {
  const c = getCountry(countryCode);
  const d = digits(phone);
  const national = c && d.startsWith(c.dial) ? d.slice(c.dial.length) : d;
  return countryCode === "IN" && national.length === 10 ? `${national.slice(0, 5)} ${national.slice(5)}` : national;
}

/* The saved details as a form: what My details and the checkout start with */
export function profileForm(p: CustomerProfile): DetailsForm {
  const country = getCountry(p.address.countryCode) ? p.address.countryCode : DEFAULT_COUNTRY;
  return {
    phone: p.phone ? nationalPhone(country, p.phone) : "",
    country,
    name: p.name,
    company: p.company,
    gstin: p.gstin,
    address1: p.address.address1,
    address2: p.address.address2,
    city: p.address.city,
    state: p.address.state,
    postalCode: p.address.postalCode,
  };
}

/* A checked order customer (toOrderCustomer) as the account saves it */
export function savedDetails(c: OrderCustomer) {
  return {
    name: c.name,
    phone: c.phone,
    company: c.company,
    gstin: c.gstin,
    address: {
      address1: c.address1, address2: c.address2, city: c.city, state: c.state,
      postalCode: c.postalCode, country: c.country, countryCode: c.countryCode,
    } satisfies SavedAddress,
  };
}

/* ── Order and payment states, as customers see them ── */
export type OrderStatus = "awaiting_payment" | "placed" | "confirmed" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
type Tone = "brand" | "live" | "danger" | "neutral";

export const orderStatusMeta: Record<OrderStatus, { label: string; tone: Tone }> = {
  awaiting_payment: { label: "Waiting for payment", tone: "neutral" },
  placed: { label: "Placed", tone: "brand" },
  confirmed: { label: "Confirmed", tone: "brand" },
  shipped: { label: "Shipped", tone: "brand" },
  delivered: { label: "Delivered", tone: "live" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

export const paymentStatusMeta: Record<PaymentStatus, { label: string; tone: Tone }> = {
  pending: { label: "Payment pending", tone: "neutral" },
  paid: { label: "Paid", tone: "live" },
  failed: { label: "Payment failed", tone: "danger" },
  refunded: { label: "Refunded", tone: "neutral" },
};

/* The steps an order moves through, for the progress tracker */
export const ORDER_STEPS = ["placed", "confirmed", "shipped", "delivered"] as const;
export type OrderStep = (typeof ORDER_STEPS)[number];

export const toneCls: Record<Tone, string> = {
  brand: "bg-brand-soft text-brand",
  live: "bg-live-soft text-live",
  danger: "bg-danger/10 text-danger",
  neutral: "bg-mist text-body border border-line",
};

/* Dates in India time, the same on the server and in the browser */
export const formatDate = (d: Date | string, withTime = false) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(new Date(d));

export const ORDER_REFERENCE = /^OZT-\d{6}-[2-9A-HJ-NP-Z]{4}$/;
