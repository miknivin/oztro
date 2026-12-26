import { NextResponse } from "next/server";
import { detailsErrors, detailsFields, savedDetails, type DetailsForm } from "@/data/account";
import { toOrderCustomer } from "@/data/checkout";
import { currentCustomer } from "@/lib/customer-session";
import { saveDetails } from "@/lib/customer-store";
import { readJsonBody } from "@/lib/request";

/* ── POST /api/account/details { details } ─────────────────────
   My details: saves the signed-in customer's name, phone and address.
   The same rules as the checkout, so saved details always pass there.
   200 { ok } · 400 a field is invalid · 401 not signed in · 502 */

export async function POST(req: Request) {
  const read = await readJsonBody(req, 10_000);
  if (!read.ok) return read.res;

  try {
    const customer = await currentCustomer();
    if (!customer) return NextResponse.json({ error: "Your sign-in has ended. Sign in again to save your details." }, { status: 401 });

    const b = (read.body ?? {}) as Record<string, unknown>;
    const raw = (b.details && typeof b.details === "object" ? b.details : {}) as Record<string, unknown>;
    const form = Object.fromEntries(detailsFields.map((k) => [k, typeof raw[k] === "string" ? (raw[k] as string).slice(0, 2000) : ""])) as DetailsForm;
    form.country = form.country.trim().toUpperCase();

    const errors = detailsErrors(form);
    const first = detailsFields.find((k) => errors[k]);
    if (first) return NextResponse.json({ error: errors[first] }, { status: 400 });

    const saved = await saveDetails(customer.id, savedDetails(toOrderCustomer({ ...form, email: customer.email, notes: "" })));
    if (!saved) return NextResponse.json({ error: "Your sign-in has ended. Sign in again to save your details." }, { status: 401 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Details not saved:", err);
    return NextResponse.json({ error: "We couldn't save your details just now. Try again in a minute." }, { status: 502 });
  }
}
