"use client";

import Link from "next/link";
import { FadeUp, Stagger, StaggerItem } from "./animations";
import { ProductFeature } from "./ProductFeature";
import { Eyebrow, card } from "./section";
import { formatPrice, imageSrcSet, type Product } from "../../data/products";

export function ShopPage({ products }: { products: Product[] }) {
  return (
    <>
      {/* Header */}
      <section className="pt-[112px] lg:pt-[152px] pb-12 md:pb-16">
        <FadeUp className="page-container flex flex-col items-center text-center gap-4">
          <Eyebrow>OZTTRO SHOP</Eyebrow>
          <h1 className="font-extrabold text-ink text-[36px] sm:text-[46px] lg:text-[60px] tracking-[-0.035em] leading-[1.1] text-balance">
            From Nature to the World
          </h1>
          <p className="text-body text-[16px] md:text-[18px] leading-[1.7] max-w-[560px]">
            Packed at source with care to deliver nature's best, to the world.
          </p>
        </FadeUp>
      </section>

      {/* A single product gets the full feature band; a lone card in a grid looks empty */}
      {products.length === 0 ? (
        <section className="pb-16 md:pb-24">
          <p className="page-container text-center text-body text-[16px] leading-[1.7]">
            Nothing is on sale right now. For bulk and export orders,{" "}
            <Link href="/contact" className="font-semibold text-brand hover:underline">contact us</Link>.
          </p>
        </section>
      ) : products.length === 1 ? (
        <ProductFeature product={products[0]} />
      ) : (
        <section className="pb-16 md:pb-24">
          <div className="page-container">
            <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
              {products.map((p) => {
                const [img] = p.images;
                return (
                  <StaggerItem key={p.slug} className="h-full">
                    <Link href={`/shop/${p.slug}`} className={`${card} group overflow-hidden h-full flex flex-col`}>
                      <div className="bg-pack overflow-hidden aspect-[4/5]">
                        <img
                          src={`${img.base}-640.webp`}
                          srcSet={imageSrcSet(img)}
                          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                          alt={img.alt}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-6 flex flex-col gap-1 flex-1">
                        <p className="font-bold text-ink text-[20px] tracking-[-0.02em] leading-[1.3]">{p.name}</p>
                        <p className="text-body text-[15px] leading-6">Net Wt. {p.netWeight}</p>
                        {!p.inStock ? (
                          <p className="font-semibold text-subtle text-[15px] leading-6 mt-2">Out of stock</p>
                        ) : p.price !== null && (
                          <p className="font-bold text-ink text-[18px] leading-7 mt-2">{formatPrice(p.price)}</p>
                        )}
                      </div>
                    </Link>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>
      )}
    </>
  );
}
