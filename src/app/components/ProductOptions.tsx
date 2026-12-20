"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { ProductOption } from "../../data/products";

/* ── The live products, for the bulk enquiry pop-up's list ─────
   Server pages that load the catalogue wrap their content in the provider.
   Without one, the pop-up lists only the product it was opened from. */

const ProductOptionsContext = createContext<ProductOption[]>([]);

export function ProductOptionsProvider({ products, children }: { products: ProductOption[]; children: ReactNode }) {
  return <ProductOptionsContext.Provider value={products}>{children}</ProductOptionsContext.Provider>;
}

export const useProductOptions = () => useContext(ProductOptionsContext);
