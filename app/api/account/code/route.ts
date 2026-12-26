import { NextResponse } from "next/server";
import { hasDatabase } from "@/lib/db";
import { normalEmail, requestCode } from "@/lib/customer-auth";
import { accountsConfigured } from "@/lib/customer-session";
import { mailConfigured } from "@/lib/mail";
import { clientIp, readJsonBody } from "@/lib/request";

/* ── POST /api/account/code { email } ──────────────────────────
   Emails a 6-digit sign-in code (src/lib/customer-auth.ts).
   200 { ok, notice? } · 400 bad email · 429 too many · 502 the email
   couldn't be sent · 503 sign-in isn't set up on this server */

export async function POST(req: Request) {
  const read = await readJsonBody(req, 2_000);
  if (!read.ok) return read.res;
  const body = (read.body ?? {}) as Record<string, unknown>;

  /* Spam trap: bots fill the hidden "website" field. Answer as if it worked. */
  if (typeof body.website === "string" && body.website) return NextResponse.json({ ok: true });

  if (!hasDatabase() || !accountsConfigured() || !mailConfigured()) {
    console.error("Sign-in not available: MONGODB_URI, CUSTOMER_SESSION_SECRET (32+ characters) and the RESEND_* values must be set");
    return NextResponse.json({ error: "Sign-in isn't available right now. Please try again later." }, { status: 503 });
  }

  try {
    const result = await requestCode(normalEmail(body.email), clientIp(req));
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json({ ok: true, ...(result.notice ? { notice: result.notice } : {}) });
  } catch (err) {
    console.error("Sign-in code not sent:", err);
    return NextResponse.json({ error: "We couldn't send the code just now. Try again in a minute." }, { status: 502 });
  }
}
