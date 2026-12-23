import { NextResponse, after } from "next/server";
import { parseConfirm } from "@/data/checkout";
import { hasDatabase } from "@/lib/db";
import { alertPlacedOrder } from "@/lib/order-alert";
import { confirmPayment } from "@/lib/order-store";
import { razorpayConfigured } from "@/lib/razorpay";
import { readJsonBody } from "@/lib/request";

/* ── POST /api/orders/confirm ──────────────────────────────────
   Step 3 of paying: the browser forwards Razorpay Checkout's signed success
   reply. A valid signature for the order's own Razorpay order moves the order
   to "placed" in the admin panel; staff get an email once the reply has gone.
   200 { reference, captured } · 400 not verified · 404 unknown order · 502 try again */

export async function POST(req: Request) {
  const read = await readJsonBody(req, 4_000);
  if (!read.ok) return read.res;

  if (!hasDatabase() || !razorpayConfigured()) {
    console.error("Payment not confirmed: MONGODB_URI, RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must all be set");
    return NextResponse.json({ error: "Payments can't be confirmed right now" }, { status: 503 });
  }

  const parsed = parseConfirm(read.body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const result = await confirmPayment(parsed.input);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    if (result.placedNow) after(() => alertPlacedOrder(result.orderId, result));
    return NextResponse.json({ reference: parsed.input.reference, captured: result.captured });
  } catch (err) {
    console.error(`Payment for ${parsed.input.reference} not confirmed:`, err);
    return NextResponse.json({ error: "We couldn't confirm the payment just now" }, { status: 502 });
  }
}
