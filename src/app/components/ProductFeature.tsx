"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { FadeLeft, FadeRight } from "./animations";
import { BulkEnquiryButton } from "./BulkEnquiry";
import { imageSrcSet, type Product } from "../../data/products";

/* ── Full-width navy band for one product ─────────────────────
   The background matches the studio photo's backdrop, so the pack
   appears to stand on the section itself. Used on Home and on the
   Shop page while there is only one product. */
export function ProductFeature({ product, headingLevel = "h2" }: { product: Product; headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  const [studio] = product.images;
  const href = `/shop/${product.slug}`;

  return (
    <section className="bg-pack overflow-hidden">
      <div className="page-container grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 items-center py-14 md:py-20 lg:py-6">
        <FadeLeft className="flex justify-center">
          <Link href={href} className="block w-full max-w-[440px] sm:max-w-[520px] lg:max-w-[600px]">
            <img
              src={`${studio.base}-1200.webp`}
              srcSet={imageSrcSet(studio)}
              sizes="(min-width: 1024px) 600px, (min-width: 640px) 520px, 90vw"
              alt={studio.alt}
              loading="lazy"
              /* Soft edges so the photo's own border and the end of its shadow melt into the band */
              className="w-full aspect-square object-cover object-[50%_55%] [mask-image:radial-gradient(closest-side,black_72%,transparent)]"
            />
          </Link>
        </FadeLeft>

        <FadeRight className="lg:py-16">
          <p className="font-bold text-gold text-[13px] leading-5 tracking-[0.12em]">{product.tagline}</p>
          <Heading className="font-extrabold text-white text-[32px] sm:text-[42px] lg:text-[52px] tracking-[-0.035em] leading-[1.1] mt-3 text-balance">
            {product.name}
          </Heading>
          {product.nameAr && (
            <p lang="ar" dir="rtl" className="text-gold text-[20px] leading-8 mt-2 text-left">{product.nameAr}</p>
          )}
          <p className="text-white/85 text-[16px] md:text-[18px] leading-[1.7] mt-5 max-w-[520px]">{product.story.text}</p>

          <ul className="flex flex-wrap gap-x-6 gap-y-3 mt-7">
            {product.claims.slice(0, 3).map((c) => (
              <li key={c.label} className="flex items-center gap-2 text-white text-[15px] leading-6 font-semibold">
                <span className="size-5 rounded-full bg-gold text-pack flex items-center justify-center shrink-0">
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                </span>
                {c.label}
              </li>
            ))}
          </ul>

          <p className="text-white/70 text-[14px] leading-5 mt-6">
            Net Wt. {product.netWeight} · {product.origin}
          </p>

          <div className="flex flex-col min-[400px]:flex-row gap-3 mt-8">
            <Link
              href={href}
              className="inline-flex items-center justify-center rounded-full px-7 py-3 text-[15px] leading-6 font-semibold bg-gold text-pack hover:bg-white transition-colors"
            >
              View product
            </Link>
            <BulkEnquiryButton
              product={product}
              className="inline-flex items-center justify-center rounded-full px-7 py-3 text-[15px] leading-6 font-semibold border border-white/35 text-white hover:border-white transition-colors"
            >
              Bulk enquiry
            </BulkEnquiryButton>
          </div>
        </FadeRight>
      </div>
    </section>
  );
}
