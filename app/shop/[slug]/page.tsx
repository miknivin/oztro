import { notFound } from "next/navigation";
import { ProductPage } from "@/app/components/ProductPage";
import { ProductOptionsProvider } from "@/app/components/ProductOptions";
import { getProducts, productOptions } from "@/lib/catalogue";

type Params = { params: Promise<{ slug: string }> };

/* Live products are built ahead. A product added in the admin panel later
   is rendered on its first visit and cached from then on; slugs that aren't
   in the catalogue return 404. */
export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const product = (await getProducts()).find((p) => p.slug === slug);
  if (!product) return {};
  return {
    title: `${product.name} — OZTTRO`,
    description: product.story.text,
    openGraph: { images: [`${product.images[0].base}-1200.webp`] },
  };
}

export default async function Product({ params }: Params) {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  return (
    <ProductOptionsProvider products={productOptions(products)}>
      <ProductPage product={product} />
    </ProductOptionsProvider>
  );
}
