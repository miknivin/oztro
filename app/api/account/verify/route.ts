import { NextResponse } from "next/server";
import { hasDatabase } from "@/lib/db";
import { normalEmail, verifyCode } from "@/lib/customer-auth";
import { accountsConfigured, startSession } from "@/lib/customer-session";
import { clientIp, readJsonBody } from "@/lib/request";

/* ── POST /api/account/verify { email, code } ──────────────────
   The right code signs in: sets the account cookie (customer-session.ts).
   200 { ok } · 400 wrong or expired code · 429 too many wrong codes · 503 */

export async function POST(req: Request) {
  const read = await readJsonBody(req, 2_000);
  if (!read.ok) return read.res;
  const body = (read.body ?? {}) as Record<string, unknown>;

  if (!hasDatabase() || !accountsConfigured()) {
    return NextResponse.json({ error: "Sign-in isn't available right now. Please try again later." }, { status: 503 });
  }

  try {
    const result = await verifyCode(normalEmail(body.email), body.code, clientIp(req));
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    await startSession(result.userId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Sign-in failed:", err);
    return NextResponse.json({ error: "We couldn't sign you in just now. Try again in a minute." }, { status: 502 });
  }
}
