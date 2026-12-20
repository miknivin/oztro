import type { Metadata } from "next";
import { CheckoutPage } from "@/app/components/CheckoutPage";
import { ProductOptionsProvider } from "@/app/components/ProductOptions";
import { MAX_QTY } from "@/data/checkout";
import { getProducts, productOptions } from "@/lib/catalogue";
import { getShopSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Checkout — OZTTRO",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ product?: string | string[]; qty?: string | string[] }> };

const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);

export default async function Checkout({ searchParams }: Props) {
  const params = await searchParams;
  const [products, settings] = await Promise.all([getProducts(), getShopSettings()]);
  const product = products.find((p) => p.slug === first(params.product)) ?? null;
  const qty = Math.min(MAX_QTY, Math.max(1, Math.floor(Number(first(params.qty)) || 1)));
  return (
    <ProductOptionsProvider products={productOptions(products)}>
      <CheckoutPage product={product} initialQty={qty} shippingFee={settings.shippingFee} />
    </ProductOptionsProvider>
  );
}
