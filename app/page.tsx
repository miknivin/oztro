import { HomePage } from "@/app/components/HomePage";
import { ProductOptionsProvider } from "@/app/components/ProductOptions";
import { getProducts, productOptions } from "@/lib/catalogue";

export const metadata = {
  title: "OZTTRO — Premium Global Spice Exports",
  description:
    "World-class export of AAA-grade spices including Cardamom, Turmeric, and Black Pepper. Trusted by 40+ countries worldwide.",
};

export default async function Home() {
  const products = await getProducts();
  return (
    <ProductOptionsProvider products={productOptions(products)}>
      <HomePage featured={products[0] ?? null} />
    </ProductOptionsProvider>
  );
}
