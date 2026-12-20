import "server-only";
import type { Enquiry } from "@/data/enquiries";
import { getDb } from "./db";

/* ── Saving an enquiry into the admin panel's database ─────────
   Staff see it in the admin panel exactly as if the admin had received it.
   This mirrors three files in oztro-admin; change them together:
   - src/lib/enquiries.ts    createEnquiry(): duplicate check, field mapping
   - src/lib/references.ts   nextEnquiryReference(): ENQ-1001, ENQ-1002, …
   - src/models/Enquiry.ts   the document shape and defaults */

const DUPLICATE_WINDOW_MS = 10 * 60_000;

type Counter = { _id: string; seq: number };

/* Returns the reference to show the customer */
export async function saveEnquiry(e: Enquiry): Promise<string> {
  const db = await getDb();
  const enquiries = db.collection("enquiries");
  /* The admin panel stores emails in lower case */
  const email = e.email.toLowerCase();

  /* A buyer may press Send twice. If the same enquiry arrived in the last
     10 minutes, hand back its reference instead of storing it again. */
  const sameContent =
    e.type === "bulk"
      ? { "product.slug": e.product.slug, quantity: e.quantity, unit: e.unit }
      : { productRequirement: e.productRequirement };
  const duplicate = await enquiries.findOne(
    { email, type: e.type, message: e.message, createdAt: { $gt: new Date(Date.now() - DUPLICATE_WINDOW_MS) }, ...sameContent },
    { projection: { reference: 1 } },
  );
  if (typeof duplicate?.reference === "string") return duplicate.reference;

  const counter = await db
    .collection<Counter>("counters")
    .findOneAndUpdate({ _id: "enquiry" }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" });
  const reference = `ENQ-${1000 + (counter?.seq ?? 1)}`;

  const now = new Date();
  const bulk = e.type === "bulk";
  await enquiries.insertOne({
    reference,
    type: e.type,
    status: "new",
    submittedAt: new Date(e.createdAt),
    source: e.source,
    name: e.name,
    company: e.company,
    email,
    phone: bulk ? e.phone : "",
    country: bulk ? e.country.name : e.country,
    countryCode: bulk ? e.country.code : "",
    product: bulk ? e.product : null,
    quantity: bulk ? e.quantity : null,
    unit: bulk ? e.unit : "",
    productRequirement: bulk ? "" : e.productRequirement,
    message: e.message,
    activity: [],
    createdAt: now,
    updatedAt: now,
    __v: 0,
  });
  return reference;
}
