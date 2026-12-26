"use client";

import Link from "next/link";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { business } from "../../data/business";
import { FadeUp, FadeIn, FadeLeft, FadeRight, Stagger, StaggerItem, motion } from "./animations";
import { Eyebrow, IconTile, Pipeline, card, h2Cls, primaryBtn, secondaryBtn } from "./section";
import { ProductFeature } from "./ProductFeature";
import { YouTubeVideo, youtubeWatchUrl } from "./YouTubeVideo";
import type { Product } from "../../data/products";
import svgPaths from "../../imports/Home/svg-wn5xcdn5w2";

const heroVideo = "/hero-video.mp4";
import imgGradientImport from "../../imports/Home/36ea541e467b25a1f06c7d237e58e071cf4862ca.png";
import imgBlackPepperImport from "../../imports/Home/e015bc418d63502421e8fd6aa43adecf12caa23f.png";
import imgCinnamonImport from "../../imports/Home/06835955baeb614bb5d56ce8c9b523a5a471d0e6.png";
import imgSpice2Import from "../../imports/Home/acc5d3e6df5f4852f4bec58b10ed6a22feda885a.png";
import imgSpice3Import from "../../imports/Home/abd22b13740d0ce926e298ed7784f744f3838c35.png";
import imgPremiumSpicesCollectionImport from "../../imports/Home/8cc41e4c149c6573c70f2e5c9c7f4a3e84ddf19e.png";

const imgGradient = typeof imgGradientImport === "string" ? imgGradientImport : imgGradientImport.src;
const imgBlackPepper = typeof imgBlackPepperImport === "string" ? imgBlackPepperImport : imgBlackPepperImport.src;
const imgCinnamon = typeof imgCinnamonImport === "string" ? imgCinnamonImport : imgCinnamonImport.src;
const imgSpice2 = typeof imgSpice2Import === "string" ? imgSpice2Import : imgSpice2Import.src;
const imgSpice3 = typeof imgSpice3Import === "string" ? imgSpice3Import : imgSpice3Import.src;
const imgPremiumSpicesCollection = typeof imgPremiumSpicesCollectionImport === "string" ? imgPremiumSpicesCollectionImport : imgPremiumSpicesCollectionImport.src;

/* ── Hero with video ────────────────────────────────────────── */
function Hero() {
  const enter = (delay: number) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.0, 0.0, 0.2, 1] as const },
  });

  return (
    <section className="relative isolate overflow-hidden bg-[#0a1d42] min-h-svh flex flex-col justify-end">
      {/* Video background — rendered at native resolution, NO scale transform.
          Full height on desktop; on phones and tablets it fills the top so the ship shows above the text */}
      <div className="absolute inset-x-0 top-0 h-[58%] lg:h-full -z-10">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover object-[97%_center] lg:object-center"
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
        {/* Navy shading behind the menu and the text only, so the ship stays clear */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#081a3d]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a1d42] to-transparent to-50% lg:from-[#081a3d]/70 lg:via-[#081a3d]/15 lg:via-50% lg:to-85%" />
        <div className="absolute inset-0 hidden lg:block bg-gradient-to-r from-[#081a3d]/65 via-[#081a3d]/25 via-45% to-transparent to-70%" />
      </div>

      <div className="page-container pt-[120px] max-lg:portrait:pt-[290px] lg:pt-[140px] pb-8 lg:pb-10">
        {/* Badge */}
        <motion.div {...enter(0)} className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-1.5 mb-5 lg:mb-7">
          <span className="size-1.5 rounded-full bg-brand" />
          <span className="font-bold text-brand-dark text-[12px] leading-5 tracking-[0.04em]">ESTABLISHED 2014 • GLOBAL REACH</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          {...enter(0.08)}
          className="font-extrabold text-white text-[clamp(2.125rem,10.4vw,4rem)] lg:text-[68px] xl:text-[80px] tracking-[-0.04em] leading-[1.06]"
        >
          Defining <span className="text-[#9cc7ff]">Global</span>
          <br />
          <span className="text-[#9cc7ff]">Spice</span> Excellence.
        </motion.h1>

        {/* Subtext */}
        <motion.p {...enter(0.16)} className="text-white/90 text-[16px] md:text-[18px] leading-[1.7] max-w-[540px] mt-5 lg:mt-6">
          Strategically sourcing and exporting the world's finest spices. Experience a seamless trade pipeline where quality meets cinematic precision.
        </motion.p>

        {/* CTAs */}
        <motion.div {...enter(0.24)} className="flex flex-col min-[360px]:flex-row gap-3 mt-6 lg:mt-8">
          <Link href="/contact" className={`${primaryBtn} max-sm:flex-1 max-sm:px-4`}>Start Sourcing</Link>
          <button className={`${secondaryBtn} max-sm:flex-1 max-sm:px-4`}>Quality Protocol</button>
        </motion.div>

        {/* Stats */}
        <motion.div {...enter(0.32)} className="grid grid-cols-3 sm:flex gap-4 sm:gap-16 lg:gap-20 border-t border-white/25 mt-9 lg:mt-14 pt-6 lg:pt-7">
          {[
            { val: "10+", label: "Years of Authority" },
            { val: "250+", label: "Global Partners" },
            { val: "Live", label: "Export Tracking", dot: true },
          ].map((s) => (
            <div key={s.label}>
              <div className="flex items-center gap-2">
                {s.dot && (
                  <motion.span
                    animate={{ opacity: [1, 0.35, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="bg-[#4ade80] rounded-full size-2 md:size-2.5 shrink-0"
                  />
                )}
                <p className="font-bold text-white text-[26px] md:text-[34px] tracking-[-0.03em] leading-[1.2]">{s.val}</p>
              </div>
              <p className="text-white/90 text-[13px] md:text-[15px] leading-5 mt-1">{s.label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ── Section header with a link on the right ────────────────── */
function SplitHeader({ eyebrow, title, link, icon, iconVw }: { eyebrow: string; title: string; link: string; icon: string; iconVw: string }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8 md:mb-12">
      <FadeLeft className="flex flex-col gap-3">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className={h2Cls}>{title}</h2>
      </FadeLeft>
      <FadeRight>
        <div className="inline-flex items-center gap-2 text-brand cursor-pointer group md:pb-2">
          <span className="font-semibold text-[15px] leading-6 group-hover:underline underline-offset-4">{link}</span>
          <svg className="size-3.5" viewBox={iconVw} fill="none" aria-hidden>
            <path d={icon} fill="currentColor" />
          </svg>
        </div>
      </FadeRight>
    </div>
  );
}

/* ── Premium Exports ────────────────────────────────────────── */
function PhotoCard({ img, title, desc, badge }: { img: string; title: string; desc: string; badge?: string }) {
  return (
    <div className="group relative overflow-hidden rounded-[20px] bg-brand-soft h-[300px] lg:h-[400px]">
      <img src={img} alt={title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#081a3d]/90 via-[#081a3d]/35 via-45% to-transparent to-75%" />
      <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
        {badge && (
          <span className="inline-block bg-white rounded-full px-3 py-1 mb-3 font-bold text-ink text-[12px] leading-4">{badge}</span>
        )}
        <h3 className="font-bold text-white text-[24px] md:text-[28px] tracking-[-0.02em] leading-[1.25]">{title}</h3>
        <p className="text-white/90 text-[15px] md:text-[16px] leading-6 mt-1 max-w-[520px]">{desc}</p>
      </div>
    </div>
  );
}

function PremiumExports() {
  return (
    <section className="bg-mist py-16 md:py-24">
      <div className="page-container">
        <SplitHeader eyebrow="THE COLLECTION" title="Our Premium Exports" link="View Full Catalog" icon={svgPaths.p1e74ffc0} iconVw="0 0 13 13" />

        <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
          {/* Main featured card */}
          <StaggerItem className="sm:col-span-2 lg:col-span-3">
            <PhotoCard
              img={imgGradient}
              badge="Grade A"
              title="Master Spice Collection"
              desc="Our signature blend of globally sourced, premium grade spices tailored for high-end culinary institutions."
            />
          </StaggerItem>

          <StaggerItem className="lg:col-span-2">
            <PhotoCard img={imgBlackPepper} title="Black Pepper" desc="Tellicherry & Malabar" />
          </StaggerItem>

          <StaggerItem className="lg:col-span-2">
            <PhotoCard img={imgCinnamon} title="Ceylon Cinnamon" desc="Alba & C5 Special" />
          </StaggerItem>

          <StaggerItem className="sm:col-span-2 lg:col-span-3">
            <div className="bg-brand rounded-[20px] h-full grid grid-cols-2 gap-x-6 gap-y-8 content-center p-6 py-9 md:p-10 lg:px-14">
              {[
                { val: "40+", label: "Countries\nExported" },
                { val: "10k", label: "Metric Tons\nAnnually" },
                { val: "100%", label: "Traceability" },
                { val: "ISO", label: "22000:2018\nCertified" },
              ].map((s) => (
                <div key={s.val}>
                  <p className="font-bold text-white text-[38px] md:text-[52px] tracking-[-0.035em] leading-[1.1]">{s.val}</p>
                  <p className="font-medium text-white text-[14px] md:text-[15px] whitespace-pre-line leading-5 mt-2">{s.label}</p>
                </div>
              ))}
            </div>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}

/* ── Precision Trade ────────────────────────────────────────── */
function PrecisionTrade() {
  const cards = [
    { icon: svgPaths.p2256d300, vw: "0 0 20 25", title: "Certified Quality", desc: "Stringent multi-tier testing and international certifications ensuring only the finest harvest reaches your facility." },
    { icon: svgPaths.p29083e80, vw: "0 0 25 25", title: "Global Sourcing", desc: "A vast network of farmers and cooperatives across multiple continents, securing direct-from-origin pricing." },
    { icon: svgPaths.p29048800, vw: "0 0 25 23.75", title: "Seamless Logistics", desc: "Integrated end-to-end supply chain management with real-time global tracking and priority shipping lanes." },
    { icon: svgPaths.p3fb16680, vw: "0 0 27.5 20", title: "Trade Finance", desc: "Flexible payment terms and strategic trade finance solutions designed for long-term enterprise partnerships." },
    { icon: svgPaths.p1f38cd00, vw: "0 0 24.375 20", title: "Compliance Ready", desc: "Full adherence to international export laws, phytosanitary requirements, and customs documentation." },
    { icon: svgPaths.p3f7ba400, vw: "0 0 21.2443 21.2404", title: "Sustainability", desc: "Direct support for regenerative agriculture and ethical farming practices to protect future harvests." },
  ];
  return (
    <section className="py-16 md:py-24">
      <div className="page-container">
        <FadeUp className="text-center mb-10 md:mb-14">
          <h2 className={h2Cls}>Precision Trade. Strategic Scale.</h2>
          <p className="text-body text-[16px] md:text-[17px] leading-[1.7] max-w-[600px] mx-auto mt-4">
            Our commitment to excellence is reflected in every stage of our operations, from sourcing at the source to final delivery.
          </p>
        </FadeUp>
        {/* One panel split by hairlines: the 1px gaps show the line colour behind */}
        <FadeUp className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-line border border-line rounded-[20px] overflow-hidden">
          {cards.map((c) => (
            <div key={c.title} className="bg-white p-6 md:p-9 flex sm:flex-col gap-5 transition-colors duration-300 hover:bg-mist">
              <IconTile d={c.icon} vw={c.vw} />
              <div>
                <h3 className="font-bold text-ink text-[19px] md:text-[22px] tracking-[-0.02em] leading-[1.3]">{c.title}</h3>
                <p className="text-body text-[15px] md:text-[16px] leading-[1.65] mt-2">{c.desc}</p>
              </div>
            </div>
          ))}
        </FadeUp>
      </div>
    </section>
  );
}

/* ── Luxury Exports ─────────────────────────────────────────── */
function LuxuryExports() {
  const products = [
    { img: imgPremiumSpicesCollection, origin: "ORIGIN: WESTERN GHATS", name: "Green Cardamom", desc: "Grade 8mm+ jumbo pods, bold aroma, vibrant color." },
    { img: imgSpice2, origin: "ORIGIN: MALABAR COAST", name: "Black Pepper", desc: "High-density Tellicherry bold, intense heat and essential oils." },
    { img: imgSpice3, origin: "ORIGIN: ERODE", name: "Turmeric", desc: "Curcumin rich, sun-dried fingers and ultra-fine powder." },
  ];
  return (
    <section className="bg-mist py-16 md:py-24">
      <div className="page-container">
        <SplitHeader eyebrow="The OZTTRO Portfolio" title="Luxury Grade Exports" link="View Complete Catalog" icon={svgPaths.p1a406200} iconVw="0 0 16 16" />

        {/* Cards stack on phones, turn sideways on tablets, and sit three across on desktop */}
        <Stagger className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6">
          {products.map((p) => (
            <StaggerItem key={p.name} className="h-full">
              <div className={`${card} group overflow-hidden h-full flex flex-col sm:flex-row lg:flex-col`}>
                <div className="overflow-hidden shrink-0 sm:w-2/5 lg:w-full aspect-[4/3] bg-brand-soft">
                  <img src={p.img} alt={p.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="p-6 sm:p-8 flex flex-col flex-1">
                  <Eyebrow>{p.origin}</Eyebrow>
                  <h3 className="font-bold text-ink text-[22px] lg:text-[26px] tracking-[-0.02em] leading-[1.25] mt-2">{p.name}</h3>
                  <p className="text-body text-[15px] md:text-[16px] leading-[1.65] mt-2 mb-6">{p.desc}</p>
                  <button className={`${secondaryBtn} w-full sm:w-fit lg:w-full mt-auto`}>Specifications</button>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ── Export Pipeline ────────────────────────────────────────── */
function ExportPipeline() {
  const steps = [
    { d: svgPaths.p21b88680, vw: "0 0 22.01 20", label: "1. Procurement", desc: "Direct sourcing from audited farm networks." },
    { d: svgPaths.p376fb300, vw: "0 0 14 19", label: "2. Analysis", desc: "Lab testing for moisture, oil content & purity." },
    { d: svgPaths.p643d217, vw: "0 0 20 20", label: "3. Processing", desc: "Climate-controlled sorting & industrial cleaning." },
    { d: svgPaths.pc679c40, vw: "0 0 16 20", label: "4. Compliance", desc: "Customized packaging & export documentation." },
    { d: svgPaths.p146eb80, vw: "0 0 22 16", label: "5. Dispatch", desc: "Priority global freight with live cargo tracking." },
  ];
  return (
    <section className="py-16 md:py-24">
      <div className="page-container">
        <Pipeline steps={steps} />
      </div>
    </section>
  );
}

/* ── Certifications ─────────────────────────────────────────── */
function Certifications() {
  const certs = [
    { icon: svgPaths.p295ae000, vw: "0 0 24 31.5", label: "ISO 22000" },
    { icon: svgPaths.p3bb1200, vw: "0 0 33 31.5", label: "HACCP CERTIFIED" },
    { icon: svgPaths.p3f983240, vw: "0 0 30 30", label: "FSSAI REGISTERED" },
    { icon: svgPaths.p31641a00, vw: "0 0 24 30", label: "SPICES BOARD INDIA" },
    { icon: svgPaths.p345427e0, vw: "0 0 33 25.8", label: "USDA ORGANIC" },
  ];
  return (
    <section>
      <FadeIn className="page-container">
        {/* Three over two on phones, a single row from large screens up */}
        <div className="border-y border-line py-8 lg:py-9 grid grid-cols-6 gap-x-3 gap-y-7 lg:flex lg:justify-between">
          {certs.map((c, i) => (
            <div key={c.label} className={`${i < 3 ? "col-span-2" : "col-span-3"} flex flex-col lg:flex-row items-center gap-2.5 text-center text-ink`}>
              <svg className="h-7 w-7 shrink-0" viewBox={c.vw} fill="none" aria-hidden><path d={c.icon} fill="currentColor" /></svg>
              <span className="font-bold text-[12px] lg:text-[13px] leading-4 tracking-[0.03em]">{c.label}</span>
            </div>
          ))}
        </div>
      </FadeIn>
    </section>
  );
}

/* ── Office tour (YouTube Short) ────────────────────────────── */
/* Our own cover image until someone presses play (see YouTubeVideo) */
const tour = {
  id: "9k6PIDwF43k",
  title: "A tour of the new OZTTRO export office",
  poster: "/home/office-tour",
};

function OfficeTour() {
  const iconTile = "bg-brand-soft text-brand rounded-[14px] size-12 flex items-center justify-center shrink-0";
  return (
    <section className="bg-mist py-16 md:py-24 overflow-hidden">
      {/* Phones: heading, video, then the details. Desktop: text on the left, video on the right */}
      <div className="page-container grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] gap-y-10 lg:gap-y-0 lg:gap-x-16 items-center">
        <FadeLeft className="lg:col-start-1 lg:row-start-2 max-w-[540px]">
          <Eyebrow>Inside OZTTRO</Eyebrow>
          <h2 className={`${h2Cls} mt-3`}>Step inside our new export office</h2>
          <p className="text-body text-[16px] md:text-[17px] leading-[1.7] mt-4">
            Take a quick look around the new OZTTRO office in {business.address.city}, {business.address.state}, where our
            team looks after every order and export enquiry.
          </p>
        </FadeLeft>

        <FadeRight className="lg:col-start-2 lg:row-start-1 lg:row-span-4 flex flex-col items-center">
          <div className="relative isolate w-full flex justify-center">
            {/* Soft disc behind the frame */}
            <span aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 w-[min(100%,440px)] aspect-square rounded-full bg-brand-soft" />
            <YouTubeVideo
              id={tour.id}
              title={tour.title}
              vertical
              label="OFFICE TOUR"
              poster={{
                src: `${tour.poster}-360.webp`,
                srcSet: `${tour.poster}-360.webp 360w, ${tour.poster}-720.webp 720w`,
                sizes: "(min-width: 1024px) 320px, 300px",
              }}
              className="max-w-[300px] lg:max-w-[320px]"
            />
          </div>
          <a
            href={youtubeWatchUrl(tour.id, true)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 mt-5 text-brand font-semibold text-[15px] leading-6 hover:underline underline-offset-4"
          >
            Watch on YouTube
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </FadeRight>

        <FadeLeft delay={0.1} className="lg:col-start-1 lg:row-start-3 w-full max-w-[640px] lg:max-w-[540px] lg:mt-8">
          {/* Side by side where there is room; stacked beside the video on desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-px bg-line border border-line rounded-[20px] overflow-hidden">
            <div className="bg-white p-5 md:p-6 flex gap-4">
              <span className={iconTile}><MapPin className="size-[22px]" aria-hidden /></span>
              <div>
                <p className="font-bold text-ink text-[16px] leading-6">Our office</p>
                <p className="text-body text-[15px] leading-6 mt-0.5">
                  {business.address.city}, {business.address.district}, {business.address.state}
                </p>
                <a
                  href={business.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-1 text-brand font-semibold text-[14px] leading-6 hover:underline underline-offset-4"
                >
                  Get directions
                </a>
              </div>
            </div>
            <div className="bg-white p-5 md:p-6 flex gap-4">
              <span className={iconTile}><Clock className="size-[22px]" aria-hidden /></span>
              <div>
                <p className="font-bold text-ink text-[16px] leading-6">Office hours</p>
                <p className="text-body text-[15px] leading-6 mt-0.5">
                  {business.workingDays}
                  <br />
                  {business.workingHours}
                </p>
              </div>
            </div>
          </div>
          <Link href="/contact" className={`${primaryBtn} mt-8 max-sm:w-full`}>Get in touch</Link>
        </FadeLeft>
      </div>
    </section>
  );
}

/* ── Global Trade ───────────────────────────────────────────── */
function GlobalTrade() {
  return (
    <section className="py-16 md:py-24">
      <div className="page-container">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 md:gap-6">
          <FadeLeft className="lg:col-span-3">
            <div className="bg-brand-soft rounded-[20px] p-6 py-9 md:p-12 h-full flex flex-col">
              <h2 className={h2Cls}>Global Trade Sovereignty</h2>
              <p className="text-body text-[16px] md:text-[17px] leading-[1.7] mt-4 max-w-[480px]">Operating at the intersection of traditional agriculture and high-speed global commerce.</p>
              <div className="grid grid-cols-2 gap-6 mt-auto pt-10">
                {[{ val: "42+", label: "Countries Reached" }, { val: "12M+", label: "KG Exported Yearly" }].map((s) => (
                  <div key={s.val} className="border-t border-brand/25 pt-5">
                    <p className="font-bold text-brand text-[38px] md:text-[52px] tracking-[-0.035em] leading-[1.1]">{s.val}</p>
                    <p className="font-medium text-ink text-[14px] md:text-[15px] leading-5 mt-2">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </FadeLeft>

          <FadeRight className="lg:col-span-2">
            <div className="bg-white border border-line rounded-[20px] p-6 py-9 md:p-12 h-full flex flex-col">
              <svg className="h-6 w-auto self-start text-brand mb-6" viewBox="0 0 26 18" fill="none" aria-hidden>
                <path d={svgPaths.p1c110f00} fill="currentColor" />
              </svg>
              <p className="font-medium text-ink text-[18px] md:text-[20px] leading-[1.6]">
                "OZTTRO's consistency in spice density and color has been the cornerstone of our premium seasoning line for five years."
              </p>
              <div className="flex items-center gap-4 mt-auto pt-10">
                <div className="bg-ink rounded-full size-12 shrink-0" />
                <div>
                  <p className="font-bold text-ink text-[16px] leading-6">Marco Van Der Zee</p>
                  <p className="text-body text-[14px] leading-5">Director, Eurospice Global</p>
                </div>
              </div>
            </div>
          </FadeRight>
        </div>
      </div>
    </section>
  );
}

/* ── Page root ──────────────────────────────────────────────── */
export function HomePage({ featured }: { featured: Product | null }) {
  return (
    <>
      <Hero />
      <PremiumExports />
      {featured && <ProductFeature product={featured} />}
      <PrecisionTrade />
      <LuxuryExports />
      <ExportPipeline />
      <Certifications />
      <OfficeTour />
      <GlobalTrade />
    </>
  );
}
