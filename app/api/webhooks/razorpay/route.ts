import { after } from "next/server";
import { alertPlacedOrder } from "@/lib/order-alert";
import { handleRazorpayEvent, webhookSecret, webhookSignatureValid } from "@/lib/razorpay-webhook";

/* ── POST /api/webhooks/razorpay ───────────────────────────────
   Called by Razorpay, not the browser, so there is no same-origin check: the
   signature is the check. Set up in Razorpay Dashboard → Account & Settings →
   Webhooks with https://www.ozttro.in/api/webhooks/razorpay, the secret in
   RAZORPAY_WEBHOOK_SECRET, and the events payment.authorized,
   payment.captured, payment.failed, order.paid and refund.processed.
   Answers 2xx for every correctly signed event, even ones it doesn't use, so
   Razorpay doesn't keep retrying them. An error answers 500, and Razorpay
   delivers the event again later. */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  const secret = webhookSecret();
  if (!secret) {
    console.error("Razorpay webhook refused: RAZORPAY_WEBHOOK_SECRET is not set");
    return reply({ error: "Webhook is not configured" }, 503);
  }
  if (!process.env.MONGODB_URI) return reply({ error: "Database is not configured" }, 503);

  const raw = await req.text();
  if (raw.length > 1_000_000) return reply({ error: "Request too large" }, 413);

  const signature = req.headers.get("x-razorpay-signature") ?? "";
  if (!signature || !webhookSignatureValid(raw, signature, secret)) return reply({ error: "Invalid signature" }, 400);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply({ error: "Body must be valid JSON" }, 400);
  }

  try {
    const { alert, ...result } = await handleRazorpayEvent(body, (req.headers.get("x-razorpay-event-id") ?? "").slice(0, 100));
    /* This event turned a checkout into a paid order: email staff after
       replying, so a slow email can't make Razorpay retry the delivery */
    if (alert) after(() => alertPlacedOrder(alert.orderId, alert));
    return reply({ ok: true, ...result });
  } catch (err) {
    console.error("Razorpay webhook failed:", err);
    return reply({ error: "Couldn't record the event" }, 500);
  }
}
