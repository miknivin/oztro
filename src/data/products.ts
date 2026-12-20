/* ── Retail products: types and display helpers ────────────────
   The catalogue itself lives in the admin panel and is fetched on the
   server by src/lib/catalogue.ts. This file stays free of server code,
   so client components can import it. */

export type ProductImage = {
  /* Path without the size suffix: files exist at -320, -640 and -1200 .webp */
  base: string;
  alt: string;
};

export type IconKey =
  | "leaf" | "hand" | "earth" | "sun" | "shield" | "no-additives"
  | "mountain" | "funnel" | "package";

export type Product = {
  slug: string;
  name: string;
  nameAr?: string;
  tagline: string;
  netWeight: string;
  /* In rupees. null until pricing is set: the site then shows "To be confirmed" */
  price: number | null;
  /* Staff switch this off in the admin panel; the site then stops taking orders for it */
  inStock: boolean;
  story: { title: string; text: string };
  claims: { icon: IconKey; label: string }[];
  journey: { icon: IconKey; title: string; desc: string }[];
  nutrition: { label: string; value: string }[];
  storage: string;
  shelfLife: string;
  origin: string;
  fssai: string;
  packedBy: string;
  /* Never empty: the catalogue drops products without a photo */
  images: ProductImage[];
};

/* What the bulk enquiry pop-up needs to list a product */
export type ProductOption = Pick<Product, "slug" | "name">;

/* srcSet for the three generated widths */
export function imageSrcSet(img: ProductImage) {
  return `${img.base}-320.webp 320w, ${img.base}-640.webp 640w, ${img.base}-1200.webp 1200w`;
}

export function formatPrice(rupees: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(rupees);
}
