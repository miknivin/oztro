import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

/* ── POST /api/revalidate ──────────────────────────────────────
   Called by the admin panel after staff change a product or the shop settings:
     Authorization: Bearer {REVALIDATE_SECRET}
     { "tags": ["products", "product:<slug>"] }   or   { "tags": ["settings"] }
   Drops those tags from Next's cache, so pages built from them are rebuilt on
   their next visit. REVALIDATE_SECRET is server-only and must match the admin's.
   The site caches everything under "products" today; the other tags are
   accepted so the admin's calls never fail. */

const TAG = /^(?:products|settings|product:[a-z0-9]+(?:-[a-z0-9]+)*)$/;
const MAX_BODY = 4_000;

const digest = (s: string) => createHash("sha256").update(s).digest();

export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET?.trim();
  if (!secret) {
    console.error("Revalidate refused: REVALIDATE_SECRET is not set");
    return NextResponse.json({ error: "Revalidation is not configured" }, { status: 503 });
  }

  const given = req.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim() ?? "";
  if (!timingSafeEqual(digest(given), digest(secret))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY) return NextResponse.json({ error: "Request too large" }, { status: 413 });

  let tags: unknown;
  try {
    tags = (JSON.parse(raw) as { tags?: unknown } | null)?.tags;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!Array.isArray(tags) || !tags.length || !tags.every((t) => typeof t === "string" && TAG.test(t))) {
    return NextResponse.json({ error: "tags must be a list of known cache tags" }, { status: 400 });
  }

  const unique = [...new Set(tags as string[])];
  for (const tag of unique) revalidateTag(tag);
  return NextResponse.json({ revalidated: unique });
}
