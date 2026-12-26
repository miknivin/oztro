import { NextResponse, after } from "next/server";
import { parseCheckout } from "@/data/checkout";
import { hasDatabase } from "@/lib/db";
import { currentCustomer } from "@/lib/customer-session";
import { alertPlacedOrder } from "@/lib/order-alert";
import { startOrder } from "@/lib/order-store";
import { razorpayConfigured } from "@/lib/razorpay";
import { readJsonBody } from "@/lib/request";

/* ── POST /api/orders ──────────────────────────────────────────
   Step 1 of paying: checks the checkout form again, works out the total from
   the database, saves the order as "awaiting_payment" and creates its
   Razorpay order (src/lib/order-store.ts).
   200 { reference, paid: false, razorpay: { keyId, orderId, amount, currency } }
   200 { reference, paid: true }   this checkout was already paid
   The customer must be signed in: the order goes to their account, with
   the email they signed in with.
   400 the form is invalid · 401 not signed in · 409 the price changed, reload · 422 a shop rule
   says no (out of stock, too many…) · 503 not taking orders · 502 try again */

export async function POST(req: Request) {
  const read = await readJsonBody(req, 20_000);
  if (!read.ok) return read.res;

  if (!hasDatabase() || !razorpayConfigured()) {
    console.error("Order not started: MONGODB_URI, RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must all be set");
    return NextResponse.json({ error: "Online payment isn't available right now. Please try again later." }, { status: 503 });
  }

  try {
    const customer = await currentCustomer();
    if (!customer) return NextResponse.json({ error: "Your sign-in has ended. Sign in again to place your order." }, { status: 401 });

    const parsed = parseCheckout(read.body, customer.email);
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

    const result = await startOrder(parsed.request, customer.id);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    const { ok: _ok, alert, ...payment } = result;
    /* An earlier payment for this checkout turned up just now: tell staff, after replying */
    if (alert) after(() => alertPlacedOrder(alert.orderId, alert));
    return NextResponse.json(payment);
  } catch (err) {
    console.error("Order not started:", err);
    return NextResponse.json({ error: "We couldn't start the payment just now. Please try again in a minute." }, { status: 502 });
  }
}
