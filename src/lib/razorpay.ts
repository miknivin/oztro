import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/* ── Razorpay's API (server only) ──────────────────────────────
   RAZORPAY_KEY_ID      Razorpay Dashboard → Account & Settings → API Keys.
                        rzp_test_… in test mode, rzp_live_… in live mode. Not a
                        secret: the browser needs it to open Razorpay Checkout,
                        and /api/orders hands it over with each payment.
   RAZORPAY_KEY_SECRET  the secret shown with that key. Server-only: never give
                        it a NEXT_PUBLIC_ prefix.
   Amounts are in paise, as Razorpay counts them. */

const env = (k: string) => process.env[k]?.trim() || "";
/* RAZORPAY_API_URL exists for local tests against a stand-in server only */
const api = () => env("RAZORPAY_API_URL") || "https://api.razorpay.com/v1";

export const razorpayConfigured = () => !!(env("RAZORPAY_KEY_ID") && env("RAZORPAY_KEY_SECRET"));
export const razorpayKeyId = () => env("RAZORPAY_KEY_ID");

export type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
  receipt: string | null;
  status: "created" | "attempted" | "paid";
};

export type RazorpayPayment = {
  id: string;
  order_id: string | null;
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  method?: string;
};

async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const auth = Buffer.from(`${env("RAZORPAY_KEY_ID")}:${env("RAZORPAY_KEY_SECRET")}`).toString("base64");
  const res = await fetch(api() + path, {
    method,
    headers: { Authorization: `Basic ${auth}`, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await res.json().catch(() => null)) as (T & { error?: { description?: string } }) | null;
  if (!res.ok || !data) {
    /* The path names the kind of call only; ids aren't secret but needn't fill the logs */
    throw new Error(`Razorpay ${method} ${path.split("/")[1]} failed (${res.status}): ${data?.error?.description ?? res.statusText}`);
  }
  return data;
}

export function createRazorpayOrder(o: { amount: number; receipt: string; notes: Record<string, string> }) {
  return call<RazorpayOrder>("POST", "/orders", { amount: o.amount, currency: "INR", receipt: o.receipt, notes: o.notes });
}

export const fetchRazorpayOrder = (id: string) => call<RazorpayOrder>("GET", `/orders/${encodeURIComponent(id)}`);

export const fetchOrderPayments = (id: string) =>
  call<{ items: RazorpayPayment[] }>("GET", `/orders/${encodeURIComponent(id)}/payments`);

export const fetchPayment = (id: string) => call<RazorpayPayment>("GET", `/payments/${encodeURIComponent(id)}`);

/* Razorpay Checkout's success reply is signed: HMAC-SHA256 of
   "<order id>|<payment id>" with the key secret, in hex */
export function checkoutSignatureValid(orderId: string, paymentId: string, signature: string) {
  const expected = createHmac("sha256", env("RAZORPAY_KEY_SECRET")).update(`${orderId}|${paymentId}`).digest();
  const given = Buffer.from(signature, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
