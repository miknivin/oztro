/* ── Enquiries ─────────────────────────────────────────────────
   Flow: form (browser) → POST /api/enquiries (this site's server, which
   checks everything again with parseEnquiry) → saveEnquiry() in
   src/lib/enquiry-store.ts, which stores it in MongoDB, where staff see it
   in the admin panel. The reply carries the reference to show the customer.

   The database string is a server-only environment variable, so it never
   reaches the browser. This file has no server code: the forms import it. */

import { getCountry } from "./countries";
import type { ProductOption } from "./products";
import { emailError, phoneError } from "../lib/validation";

export type BulkUnit = "kg" | "tonnes" | "packs";
export const bulkUnits: BulkUnit[] = ["kg", "tonnes", "packs"];

/* ── A checked enquiry, ready to store ── */
export type BulkEnquiry = {
  type: "bulk";
  createdAt: string;
  /* Page the enquiry was sent from */
  source: string;
  product: { slug: string; name: string };
  quantity: number;
  unit: BulkUnit;
  name: string;
  company: string;
  email: string;
  /* International format, e.g. +91 98765 43210 */
  phone: string;
  country: { code: string; name: string };
  message: string;
};

export type GeneralEnquiry = {
  type: "general";
  createdAt: string;
  source: string;
  name: string;
  company: string;
  email: string;
  /* Free text from the Contact form */
  country: string;
  productRequirement: string;
  message: string;
};

export type Enquiry = BulkEnquiry | GeneralEnquiry;

/* ── What the browser sends ── */
export type BulkEnquiryInput = {
  type: "bulk";
  productSlug: string;
  quantity: number;
  unit: BulkUnit;
  name: string;
  company: string;
  email: string;
  phone: string;
  countryCode: string;
  message: string;
  source: string;
};

export type GeneralEnquiryInput = {
  type: "general";
  name: string;
  company: string;
  email: string;
  country: string;
  productRequirement: string;
  message: string;
  source: string;
};

/* `website` is the spam trap; real visitors leave it empty */
export type EnquiryInput = (BulkEnquiryInput | GeneralEnquiryInput) & { website?: string };

/* ── Server-side check: never trust what the browser sends ── */
type Parsed = { ok: true; enquiry: Enquiry } | { ok: false; error: string };

export function parseEnquiry(body: unknown, catalogue: ProductOption[]): Parsed {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request" };
  const b = body as Record<string, unknown>;
  const problems: string[] = [];

  /* Trimmed string with a length cap; a missing value counts as empty */
  const text = (key: string, max: number, required = false) => {
    const v = typeof b[key] === "string" ? (b[key] as string).trim() : "";
    if (required && !v) problems.push(`${key} is required`);
    if (v.length > max) problems.push(`${key} is too long`);
    return v.slice(0, max);
  };

  const createdAt = new Date().toISOString();
  const source = text("source", 500);
  const name = text("name", 120, true);
  const company = text("company", 160);
  const email = text("email", 254, true);
  const message = text("message", 5000);
  if (name && name.length < 2) problems.push("name is too short");
  if (email && emailError(email)) problems.push("email is invalid");

  if (b.type === "bulk") {
    const slug = text("productSlug", 120, true);
    const product = catalogue.find((p) => p.slug === slug);
    const country = getCountry(text("countryCode", 2, true));
    const phone = text("phone", 24, true);
    const quantity = typeof b.quantity === "number" ? b.quantity : NaN;
    const unit = bulkUnits.find((u) => u === b.unit);
    if (!product) problems.push("product is unknown");
    if (!country) problems.push("country is unknown");
    if (phone && phoneError("", phone)) problems.push("phone is invalid");
    if (!(Number.isFinite(quantity) && quantity > 0 && quantity < 1e9)) problems.push("quantity is invalid");
    if (!unit) problems.push("unit is invalid");
    if (problems.length || !product || !country || !unit) return { ok: false, error: problems.join(", ") };
    return {
      ok: true,
      enquiry: {
        type: "bulk", createdAt, source, product: { slug: product.slug, name: product.name }, quantity, unit,
        name, company, email, phone, country: { code: country.code, name: country.name }, message,
      },
    };
  }

  if (b.type === "general") {
    const country = text("country", 80);
    const productRequirement = text("productRequirement", 200);
    if (!message) problems.push("message is required");
    if (problems.length) return { ok: false, error: problems.join(", ") };
    return {
      ok: true,
      enquiry: { type: "general", createdAt, source, name, company, email, country, productRequirement, message },
    };
  }

  return { ok: false, error: "Unknown enquiry type" };
}

/* ── Browser side ── */
const FALLBACK = "We couldn't send your enquiry just now. Please try again, or email us at ozttroexport@gmail.com.";

export async function sendEnquiry(input: EnquiryInput): Promise<{ ok: true; reference?: string } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = (await res.json().catch(() => ({}))) as { reference?: string; error?: string };
    if (res.ok) return { ok: true, reference: data.reference };
    /* Show our own wording for server-side problems; field problems are caught in the form first */
    return { ok: false, error: FALLBACK };
  } catch {
    return { ok: false, error: FALLBACK };
  }
}
