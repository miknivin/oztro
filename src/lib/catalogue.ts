import "server-only";
import { unstable_cache } from "next/cache";
import { YOUTUBE_ID, type IconKey, type Product, type ProductImage, type ProductOption, type ProductVideo } from "@/data/products";
import { getDb } from "./db";

/* ── The product catalogue, read from MongoDB ──────────────────
   Live products (status "active") from the `products` collection that staff
   edit in the admin panel, in display order. The result sits in Next's data
   cache under the "products" tag:
   - after staff save a product, the admin panel calls /api/revalidate,
     which drops the tag, so the change shows on the next visit;
   - it is also refreshed every hour, in case that call was missed.
   If the database can't be reached, pages keep showing the last copy.
   With no copy at all (the first build), loading fails loudly instead of
   showing an empty shop. */

export const PRODUCTS_TAG = "products";
const REFRESH_SECONDS = 60 * 60;

export const getProducts = unstable_cache(
  async (): Promise<Product[]> => {
    const db = await getDb();
    const docs = await db
      .collection("products")
      .find({ status: "active" })
      .sort({ sortOrder: 1, createdAt: 1 })
      .toArray();
    return docs.flatMap((doc) => {
      const product = toProduct(doc);
      if (!product) console.error(`Skipped product ${doc._id}: it has no valid slug, name or photo.`);
      return product ? [product] : [];
    });
  },
  /* Change the key when Product gains a field, so a copy cached in the old shape isn't served after a deploy */
  ["catalogue-products-v2"],
  { tags: [PRODUCTS_TAG], revalidate: REFRESH_SECONDS },
);

export function productOptions(products: Product[]): ProductOption[] {
  return products.map(({ slug, name }) => ({ slug, name }));
}

/* ── Reading a product document ────────────────────────────────
   The shape is set by the admin panel's Product model (oztro-admin/src/models/
   Product.ts). Only the fields the site shows are copied, as plain strings and
   numbers, and a record that doesn't fit is dropped rather than crashing
   every page that lists products. */

type Raw = Record<string, unknown>;

const str = (v: unknown) => (typeof v === "string" ? v : "");
const obj = (v: unknown): Raw => (v && typeof v === "object" && !Array.isArray(v) ? (v as Raw) : {});
const list = (v: unknown) => (Array.isArray(v) ? v.map(obj) : []);

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MEDIA_ID = /^[a-f0-9]{24}$/;
/* Seeded photos are paths on this site (public/products/...) */
const IMAGE_BASE = /^(?:https?:\/\/|\/(?!\/))/;

/* Photos uploaded in the admin panel are stored in MongoDB (GridFS) and served
   by this site's /api/media route; seeded photos keep their own path */
function imageBase(i: Raw) {
  const mediaId = str(i.mediaId);
  if (MEDIA_ID.test(mediaId)) return `/api/media/${mediaId}`;
  const base = str(i.base);
  return IMAGE_BASE.test(base) ? base : "";
}

function toVideo(raw: unknown): ProductVideo | null {
  const v = obj(raw);
  const youtubeId = str(v.youtubeId);
  return YOUTUBE_ID.test(youtubeId) ? { youtubeId, title: str(v.title).trim(), vertical: v.vertical === true } : null;
}

function toProduct(raw: unknown): Product | null {
  const r = obj(raw);
  const slug = str(r.slug);
  const name = str(r.name);
  const images: ProductImage[] = list(r.images)
    .map((i) => ({ base: imageBase(i), alt: str(i.alt) }))
    .filter((i) => i.base);
  if (!SLUG.test(slug) || !name || !images.length) return null;

  const story = obj(r.story);
  const price = typeof r.price === "number" && Number.isFinite(r.price) && r.price >= 0 ? r.price : null;
  return {
    slug,
    name,
    ...(str(r.nameAr) ? { nameAr: str(r.nameAr) } : {}),
    tagline: str(r.tagline),
    netWeight: str(r.netWeight),
    price,
    /* Only an explicit true sells it */
    inStock: r.inStock === true,
    story: { title: str(story.title), text: str(story.text) },
    /* An unknown icon key falls back to a generic icon on the product page */
    claims: list(r.claims).map((c) => ({ icon: str(c.icon) as IconKey, label: str(c.label) })),
    journey: list(r.journey).map((j) => ({ icon: str(j.icon) as IconKey, title: str(j.title), desc: str(j.desc) })),
    nutrition: list(r.nutrition).map((n) => ({ label: str(n.label), value: str(n.value) })),
    storage: str(r.storage),
    shelfLife: str(r.shelfLife),
    origin: str(r.origin),
    fssai: str(r.fssai),
    packedBy: str(r.packedBy),
    images,
    video: toVideo(r.video),
  };
}
