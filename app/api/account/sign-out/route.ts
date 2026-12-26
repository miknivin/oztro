import { NextResponse } from "next/server";
import { endSession } from "@/lib/customer-session";
import { readJsonBody } from "@/lib/request";

/* ── POST /api/account/sign-out ── ends the sign-in on this device */
export async function POST(req: Request) {
  const read = await readJsonBody(req, 1_000);
  if (!read.ok) return read.res;
  await endSession();
  return NextResponse.json({ ok: true });
}
