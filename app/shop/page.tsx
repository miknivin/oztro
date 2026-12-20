import { ShopPage } from "@/app/components/ShopPage";
import { ProductOptionsProvider } from "@/app/components/ProductOptions";
import { getProducts, productOptions } from "@/lib/catalogue";

export const metadata = {
  title: "Shop — OZTTRO",
  description:
    "Shop OZTTRO Natural Indian Green Cardamom: 100% natural, handpicked and sustainably sourced, packed at source in Kerala.",
};

export default async function Shop() {
  const products = await getProducts();
  return (
    <ProductOptionsProvider products={productOptions(products)}>
      <ShopPage products={products} />
    </ProductOptionsProvider>
  );
}
