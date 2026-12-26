"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowUpRight, BadgeCheck, ChevronRight, Earth, Expand, FlaskConicalOff, Funnel, Hand, Leaf, Mountain, Package, Play, ShieldCheck, ShoppingBag,
  Sun, Truck,
} from "lucide-react";
import { FadeLeft, FadeRight, FadeUp, Stagger, StaggerItem } from "./animations";
import { Eyebrow, Pipeline, card, h2Cls, primaryBtn } from "./section";
import { QtyStepper } from "./QtyStepper";
import { YouTubeVideo, youtubeWatchUrl } from "./YouTubeVideo";
import { BulkEnquiryButton } from "./BulkEnquiry";
import { deliveryWindow } from "../../data/business";
import { MAX_QTY } from "../../data/checkout";
import { formatPrice, imageSrcSet, videoPoster, type IconKey, type Product } from "../../data/products";

const icons: Record<IconKey, typeof Leaf> = {
  leaf: Leaf, hand: Hand, earth: Earth, sun: Sun, shield: ShieldCheck, "no-additives": FlaskConicalOff,
  mountain: Mountain, funnel: Funnel, package: Package,
};

function Icon({ name, className }: { name: IconKey; className?: string }) {
  const C = icons[name] ?? BadgeCheck;
  return <C className={className} strokeWidth={1.75} aria-hidden />;
}

/* The lightbox library loads only when someone reaches for the photo */
const loadLightbox = () => import("./ProductLightbox");
const ProductLightbox = dynamic(loadLightbox, { ssr: false });

/* ── Gallery: large image with a row of thumbnails; the large image opens full screen ── */
function Gallery({ product, onWatch }: { product: Product; onWatch?: () => void }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const img = product.images[active];
  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <button
          ref={opener}
          type="button"
          aria-haspopup="dialog"
          aria-label={`View image ${active + 1} of ${product.images.length} full screen`}
          onPointerEnter={loadLightbox}
          onFocus={loadLightbox}
          onTouchStart={loadLightbox}
          onClick={() => {
            setMounted(true);
            setOpen(true);
          }}
          className="group relative block w-full bg-pack rounded-[20px] md:rounded-[28px] overflow-hidden aspect-[4/5] cursor-zoom-in"
        >
          <img
            key={img.base}
            src={`${img.base}-1200.webp`}
            srcSet={imageSrcSet(img)}
            sizes="(min-width: 1024px) 640px, 100vw"
            alt={img.alt}
            className="w-full h-full object-cover"
          />
          <span
            aria-hidden
            className="absolute right-3 bottom-3 md:right-4 md:bottom-4 size-10 md:size-11 rounded-full bg-white/90 text-ink flex items-center justify-center shadow-[0_6px_20px_-6px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none"
          >
            <Expand className="size-[18px]" strokeWidth={2} />
          </span>
        </button>
        {/* Top corner, so it shows without scrolling; jumps to the product's video and starts it */}
        {onWatch && (
          <button
            type="button"
            onClick={onWatch}
            className="absolute left-3 top-3 md:left-4 md:top-4 inline-flex items-center gap-2 h-10 md:h-11 pl-1.5 pr-4 rounded-full bg-white/90 text-ink font-semibold text-[14px] leading-5 shadow-[0_6px_20px_-6px_rgba(0,0,0,0.45)] transition-colors hover:bg-white cursor-pointer"
          >
            <span aria-hidden className="size-7 md:size-8 rounded-full bg-brand text-white flex items-center justify-center">
              <Play className="size-3.5 translate-x-px fill-current" strokeWidth={0} />
            </span>
            Watch video
          </button>
        )}
      </div>
      {mounted && (
        <ProductLightbox
          images={product.images}
          index={active}
          open={open}
          onClose={() => setOpen(false)}
          onView={setActive}
          onExited={() => opener.current?.focus({ preventScroll: true })}
        />
      )}
      <div className="grid grid-cols-5 gap-2 md:gap-3">
        {product.images.map((t, i) => (
          <button
            key={t.base}
            onClick={() => setActive(i)}
            aria-label={`Show image ${i + 1} of ${product.images.length}`}
            aria-pressed={i === active}
            className={[
              "bg-pack rounded-[10px] md:rounded-[14px] overflow-hidden aspect-square cursor-pointer border-2 transition-colors",
              i === active ? "border-brand" : "border-transparent hover:border-line",
            ].join(" ")}
          >
            <img src={`${t.base}-320.webp`} alt="" loading="lazy" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProductPage({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const video = product.video;
  const videoTitle = video?.title || `${product.name}: video`;
  const [videoPlaying, setVideoPlaying] = useState(false);
  const videoBox = useRef<HTMLDivElement>(null);
  /* "Watch video" on the photo: scroll to the video and start it */
  function watchVideo() {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    videoBox.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
    setVideoPlaying(true);
  }
  return (
    <>
      {/* ── Overview ─────────────────────────────────────────── */}
      <section className="pt-[92px] lg:pt-[120px] pb-16 md:pb-24">
        <div className="page-container">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[14px] leading-5 text-subtle mb-6 lg:mb-8">
            <Link href="/shop" className="hover:text-brand transition-colors">Shop</Link>
            <ChevronRight className="size-4" aria-hidden />
            <span className="text-ink font-medium truncate">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
            <FadeLeft className="lg:col-span-7">
              <Gallery product={product} onWatch={video ? watchVideo : undefined} />
            </FadeLeft>

            <FadeRight className="lg:col-span-5 lg:pt-4">
              <Eyebrow>{product.tagline}</Eyebrow>
              <h1 className="font-extrabold text-ink text-[34px] sm:text-[44px] xl:text-[52px] tracking-[-0.035em] leading-[1.1] mt-3 text-balance">
                {product.name}
              </h1>
              {product.nameAr && (
                <p lang="ar" dir="rtl" className="text-subtle text-[20px] leading-8 mt-2 text-left">{product.nameAr}</p>
              )}

              <div className="flex flex-wrap items-center gap-3 mt-5">
                <span className="bg-brand-soft text-brand-dark font-bold text-[14px] leading-5 rounded-full px-4 py-1.5">
                  Net Wt. {product.netWeight}
                </span>
                {product.price !== null && (
                  <span className="font-bold text-ink text-[26px] leading-8">{formatPrice(product.price)}</span>
                )}
                {!product.inStock && (
                  <span className="bg-mist text-body font-bold text-[14px] leading-5 rounded-full px-4 py-1.5">Out of stock</span>
                )}
              </div>

              <p className="text-body text-[16px] md:text-[17px] leading-[1.7] mt-6">{product.story.text}</p>

              {product.inStock ? (
                <>
                  <div className="flex items-center gap-3 mt-8">
                    <QtyStepper value={qty} onChange={setQty} max={MAX_QTY} size="lg" />
                    <Link
                      href={`/checkout?product=${product.slug}&qty=${qty}`}
                      className={`${primaryBtn} flex-1 sm:flex-none sm:px-12 self-stretch gap-2`}
                    >
                      <ShoppingBag className="size-[18px]" aria-hidden />
                      Buy now
                    </Link>
                  </div>

                  <p className="flex items-start gap-2 mt-4 text-subtle text-[14px] leading-5">
                    <Truck className="size-[18px] shrink-0 text-brand" strokeWidth={1.9} aria-hidden />
                    <span>
                      Usually delivered in {deliveryWindow}. Damaged or wrong items are replaced or refunded.{" "}
                      <Link href="/shipping-policy" className="font-semibold text-brand hover:underline">Shipping</Link>
                      {" · "}
                      <Link href="/refund-policy" className="font-semibold text-brand hover:underline">Refunds</Link>
                    </span>
                  </p>
                </>
              ) : (
                <p className="text-body text-[16px] leading-[1.7] mt-8">
                  This pack is out of stock right now. Please check back soon, or send us a bulk enquiry below.
                </p>
              )}

              <ul className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-line mt-9 pt-8">
                {product.claims.map((c) => (
                  <li key={c.label} className="flex items-center gap-3 text-ink text-[15px] leading-5 font-semibold">
                    <span className="bg-brand-soft text-brand rounded-[12px] size-10 flex items-center justify-center shrink-0">
                      <Icon name={c.icon} className="size-5" />
                    </span>
                    {c.label}
                  </li>
                ))}
              </ul>
            </FadeRight>
          </div>
        </div>
      </section>

      {/* ── Journey ──────────────────────────────────────────── */}
      <section className="bg-mist py-16 md:py-24">
        <div className="page-container">
          <Pipeline
            title={product.story.title}
            intro={product.story.text}
            steps={product.journey.map((j) => ({
              icon: <Icon name={j.icon} className="size-6" />,
              label: j.title,
              desc: j.desc,
            }))}
            media={
              video && (
                <div ref={videoBox} className={`mx-auto ${video.vertical ? "max-w-[320px]" : "max-w-[960px]"}`}>
                  <YouTubeVideo
                    id={video.youtubeId}
                    title={videoTitle}
                    vertical={video.vertical}
                    poster={
                      video.vertical
                        ? { src: videoPoster(video.youtubeId, 640) }
                        : {
                            src: videoPoster(video.youtubeId, 1280),
                            srcSet: [320, 640, 1280].map((w) => `${videoPoster(video.youtubeId, w as 320 | 640 | 1280)} ${w}w`).join(", "),
                            sizes: "(min-width: 1024px) 960px, 100vw",
                          }
                    }
                    playing={videoPlaying}
                    onPlay={() => setVideoPlaying(true)}
                  />
                  <div className={`flex flex-col gap-1 mt-4 ${video.vertical ? "items-center text-center" : "sm:flex-row sm:items-center sm:justify-between sm:gap-6"}`}>
                    <p className="font-semibold text-ink text-[15px] md:text-[16px] leading-6">{videoTitle}</p>
                    <a
                      href={youtubeWatchUrl(video.youtubeId, video.vertical)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 shrink-0 text-brand font-semibold text-[15px] leading-6 hover:underline underline-offset-4"
                    >
                      Watch on YouTube
                      <ArrowUpRight className="size-4" aria-hidden />
                    </a>
                  </div>
                </div>
              )
            }
          />
        </div>
      </section>

      {/* ── Details ──────────────────────────────────────────── */}
      <section className="py-16 md:py-24">
        <div className="page-container grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
          <FadeUp className={`${card} overflow-hidden`}>
            <div className="px-6 md:px-8 pt-7 pb-4">
              <h2 className="font-bold text-ink text-[22px] md:text-[26px] tracking-[-0.025em] leading-[1.25]">Nutritional Composition</h2>
              <p className="text-subtle text-[14px] leading-5 mt-1">Per 100 g</p>
            </div>
            <table className="w-full text-[15px] leading-6">
              <tbody>
                {product.nutrition.map((n) => (
                  <tr key={n.label} className="border-t border-line">
                    <th scope="row" className="text-left font-normal text-body px-6 md:px-8 py-2.5">{n.label}</th>
                    <td className="text-right font-semibold text-ink px-6 md:px-8 py-2.5 whitespace-nowrap">{n.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </FadeUp>

          <Stagger className="flex flex-col gap-6">
            {[
              { title: "Storage", text: product.storage },
              { title: "Shelf Life", text: product.shelfLife },
              { title: "Origin", text: product.origin },
              { title: "Manufactured / Packed by", text: product.packedBy },
              { title: "FSSAI Lic. No.", text: product.fssai },
            ].map((d) => (
              <StaggerItem key={d.title} className="border-t-2 border-brand pt-4">
                <h3 className="font-bold text-ink text-[17px] leading-6">{d.title}</h3>
                <p className="text-body text-[16px] leading-[1.65] mt-1">{d.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ── Bulk buyers ──────────────────────────────────────── */}
      <section className="pb-16 md:pb-24">
        <div className="page-container">
          <FadeUp className="bg-brand-soft rounded-[20px] md:rounded-[28px] px-6 py-10 md:px-12 md:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h2 className={h2Cls}>Buying in bulk?</h2>
              <p className="text-body text-[16px] md:text-[17px] leading-[1.7] mt-3 max-w-[560px]">
                Submit your bulk requirement and our trade specialists will get back to you within 4 hours.
              </p>
            </div>
            <BulkEnquiryButton product={product} className={`${primaryBtn} shrink-0`}>Bulk enquiry</BulkEnquiryButton>
          </FadeUp>
        </div>
      </section>
    </>
  );
}
