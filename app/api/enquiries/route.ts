import { NextResponse } from "next/server";
import { parseEnquiry } from "@/data/enquiries";
import type { ProductOption } from "@/data/products";
import { getProducts, productOptions } from "@/lib/catalogue";
import { hasDatabase } from "@/lib/db";
import { saveEnquiry } from "@/lib/enquiry-store";

/* ── POST /api/enquiries ───────────────────────────────────────
   Checks a bulk or general enquiry and saves it in MongoDB, where staff see
   it in the admin panel. Needs MONGODB_URI (see src/lib/db.ts).
   A bulk enquiry must name a product that is live in the catalogue. */

const MAX_BODY = 20_000;

export async function POST(req: Request) {
  /* Only accept posts from this site's own pages */
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY) return NextResponse.json({ error: "Request too large" }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  /* Spam trap filled in: answer as if it worked, send nothing */
  if (body && typeof body === "object" && (body as Record<string, unknown>).website) {
    return NextResponse.json({ ok: true });
  }

  if (!hasDatabase()) {
    console.error("Enquiry not saved: MONGODB_URI must be set");
    return NextResponse.json({ error: "Enquiries are not connected yet" }, { status: 503 });
  }

  /* Only a bulk enquiry names a product; the contact form doesn't need the catalogue */
  let catalogue: ProductOption[] = [];
  try {
    if ((body as Record<string, unknown>)?.type === "bulk") catalogue = productOptions(await getProducts());
  } catch (err) {
    console.error("Enquiry not saved: the catalogue couldn't be loaded:", err);
    return NextResponse.json({ error: "Could not deliver the enquiry" }, { status: 502 });
  }

  const parsed = parseEnquiry(body, catalogue);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  try {
    const reference = await saveEnquiry(parsed.enquiry);
    return NextResponse.json({ ok: true, reference });
  } catch (err) {
    console.error("Enquiry not saved: the database couldn't be reached:", err);
    return NextResponse.json({ error: "Could not deliver the enquiry" }, { status: 502 });
  }
}
