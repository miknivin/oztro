"use client";

import svgPaths from "../../imports/About/svg-7nn3yhe4f3";
import imgIndianSpicesImport from "../../imports/About/bc215694bdd9ffabaaf0fd41aac648f35f2af606.png";
import imgWorldMapImport from "../../imports/About/6a7fbb3677a23d88b0ee517d1fd677cb27da68cb.png";

const imgIndianSpices = typeof imgIndianSpicesImport === "string" ? imgIndianSpicesImport : imgIndianSpicesImport.src;
const imgWorldMap = typeof imgWorldMapImport === "string" ? imgWorldMapImport : imgWorldMapImport.src;
import { FadeUp, FadeLeft, FadeRight, ScaleUp, Stagger, StaggerItem } from "./animations";
import { card, h2Cls } from "./section";

export function AboutPage() {
  return (
    <>
      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="pt-[100px] lg:pt-[136px] pb-16 md:pb-24">
        <div className="page-container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 lg:items-center">
            {/* Image — sits under the text on phones, left of it on desktop */}
            <FadeLeft className="order-2 lg:order-1 rounded-[20px] md:rounded-[28px] overflow-hidden bg-brand-soft aspect-[4/3] lg:aspect-auto lg:h-[560px]">
              <img
                src={imgIndianSpices}
                alt="Indian Spices Selection"
                /* The file has black bars on its sides; the zoom crops them out of the wider phone and tablet frame */
                className="w-full h-full object-cover scale-[1.16] lg:scale-100"
              />
            </FadeLeft>

            {/* Text */}
            <FadeRight className="order-1 lg:order-2">
              <h1 className="font-extrabold text-ink text-[36px] sm:text-[46px] xl:text-[56px] tracking-[-0.035em] leading-[1.1] text-balance">
                Built For International Trade.
              </h1>
              <div className="flex flex-col gap-5 text-body text-[16px] md:text-[17px] leading-[1.7] mt-6">
                <p>
                  OZTTRO began with a singular vision: to bridge the gap between India's rich agricultural heritage and the rigorous demands of the global luxury market. We don't just export spices; we export a standard of excellence that spans the entire value chain.
                </p>
                <p>
                  Our infrastructure is designed for high-volume, precision logistics. From state-of-the-art processing facilities in the heart of spice-growing regions to a sophisticated digital tracking ecosystem, every kilogram of OZTTRO spice is a testament to technological integration and traditional mastery.
                </p>
              </div>

              <button className="flex items-center gap-4 group cursor-pointer mt-8">
                <span className="size-12 rounded-full bg-brand text-white flex items-center justify-center shrink-0 group-hover:bg-brand-dark transition-colors">
                  <svg className="ml-0.5" width="11" height="14" viewBox="0 0 11 14" fill="none" aria-hidden>
                    <path d={svgPaths.p30eba500} fill="currentColor" />
                  </svg>
                </span>
                <span className="font-bold text-ink text-[14px] leading-5 tracking-[0.03em] group-hover:text-brand transition-colors">SEE THE OPERATIONS FILM</span>
              </button>
            </FadeRight>
          </div>

          {/* Stats — one panel split by hairlines */}
          <FadeUp className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line rounded-[20px] overflow-hidden mt-10 lg:mt-16">
            {[
              { val: "10+", label: "YEARS EXPERIENCE" },
              { val: "10000+", label: "SATISFIED CLIENTS" },
              { val: "250+", label: "EXPORT PRODUCTS" },
              { val: "ISO", label: "CERTIFIED", icon: true },
            ].map((s) => (
              <div key={s.val} className="bg-white px-5 py-6 md:px-8 md:py-8">
                <p className="font-bold text-ink text-[28px] md:text-[38px] tracking-[-0.03em] leading-[1.15]">{s.val}</p>
                <div className="mt-2 min-h-5">
                  {s.icon ? (
                    <svg className="text-brand" width="22" height="21" viewBox="0 0 22 21" fill="none" aria-hidden>
                      <path d={svgPaths.p13774060} fill="currentColor" />
                    </svg>
                  ) : (
                    <p className="font-semibold text-subtle text-[12px] md:text-[13px] leading-5 tracking-[0.03em]">{s.label}</p>
                  )}
                </div>
              </div>
            ))}
          </FadeUp>
        </div>
      </section>

      {/* ── Mission & Vision ────────────────────────────────────── */}
      <section className="bg-mist py-16 md:py-24">
        <div className="page-container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {/* Mission */}
            <FadeLeft>
              <div className={`${card} p-6 py-8 md:p-10 lg:p-12 h-full`}>
                <div className="flex items-start justify-between gap-6">
                  <h2 className="font-bold text-ink text-[26px] md:text-[32px] tracking-[-0.025em] leading-[1.25]">Our Mission</h2>
                  <svg className="text-brand size-12 md:size-14 shrink-0" viewBox="32 32 79 79" fill="none" aria-hidden>
                    <path d={svgPaths.p3183300} fill="currentColor" />
                  </svg>
                </div>
                <p className="text-body text-[16px] md:text-[18px] leading-[1.7] mt-5">
                  To architect a transparent, high-efficiency spice supply chain that empowers local cultivators while delivering unparalleled purity and flavor profiles to global food manufacturers and luxury retailers.
                </p>
              </div>
            </FadeLeft>

            {/* Vision */}
            <FadeRight>
              <div className={`${card} p-6 py-8 md:p-10 lg:p-12 h-full`}>
                <div className="flex items-start justify-between gap-6">
                  <h2 className="font-bold text-ink text-[26px] md:text-[32px] tracking-[-0.025em] leading-[1.25]">Our Vision</h2>
                  <svg className="text-brand size-12 md:size-14 shrink-0" viewBox="32 18 88 88" fill="none" aria-hidden>
                    <path d={svgPaths.p36293380} fill="currentColor" />
                  </svg>
                </div>
                <p className="text-body text-[16px] md:text-[18px] leading-[1.7] mt-5">
                  To be the global benchmark for spice excellence, where the name OZTTRO is synonymous with innovation, ethical sourcing, and the definitive standard of sensory quality across all 7 continents.
                </p>
              </div>
            </FadeRight>
          </div>
        </div>
      </section>

      {/* ── Global Operations Framework ─────────────────────────── */}
      <section className="py-16 md:py-24">
        <div className="page-container">
          <FadeUp>
            <h2 className={`${h2Cls} text-center mb-10 md:mb-14`}>
              Global Operations Framework
            </h2>
          </FadeUp>

          {/* Map card — height follows the content on phones so nothing is cut off */}
          <ScaleUp>
            <div className="relative isolate bg-brand-soft rounded-[20px] md:rounded-[28px] overflow-hidden flex flex-col items-center justify-center gap-10 px-5 py-14 md:px-10 lg:min-h-[540px]">
              {/* The artwork is dark, so it is inverted to sit on a light card */}
              <img
                src={imgWorldMap}
                alt="Export Network Map"
                className="absolute inset-0 -z-10 w-full h-full object-cover invert hue-rotate-180 mix-blend-multiply opacity-35"
              />

              {/* Stats overlay */}
              <Stagger className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-9 w-full max-w-[1024px]">
                {[
                  { val: "42+", label: "DESTINATIONS" },
                  { val: "12M+", label: "KG ANNUALLY" },
                  { val: "98%", label: "RETENTION" },
                  { val: "24/7", label: "TRADE SUPPORT" },
                ].map((s) => (
                  <StaggerItem key={s.val} className="text-center">
                    <p className="font-bold text-ink text-[38px] md:text-[48px] lg:text-[60px] tracking-[-0.035em] leading-[1.1]">{s.val}</p>
                    <p className="font-bold text-ink text-[12px] md:text-[13px] leading-5 tracking-[0.04em] mt-2">{s.label}</p>
                  </StaggerItem>
                ))}
              </Stagger>

              {/* Live tracking badge */}
              <div className="bg-white rounded-full px-5 py-2.5 flex items-center gap-2.5 shadow-[0_8px_24px_-12px_rgba(12,35,80,0.35)]">
                <span className="size-2 rounded-full bg-live shrink-0" />
                <span className="font-bold text-ink text-[12px] md:text-[13px] leading-5 tracking-[0.03em]">LIVE EXPORT TRACKING ACTIVE</span>
              </div>
            </div>
          </ScaleUp>
        </div>
      </section>

      {/* ── Quote + Values ──────────────────────────────────────── */}
      <section className="bg-mist py-16 md:py-24">
        <div className="page-container">
          <FadeUp>
            <p className="font-medium text-ink text-[30px] sm:text-[42px] lg:text-[56px] tracking-[-0.035em] leading-[1.15] text-center text-balance mb-12 md:mb-20">
              "Driven By Precision.{" "}
              <span className="font-extrabold text-brand">Built On Trust.</span>"
            </p>
          </FadeUp>

          <Stagger className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {[
              {
                title: "Uncompromising Ethics",
                desc: "We operate with radical transparency, ensuring that every partner in our ecosystem is treated with dignity and fairness.",
              },
              {
                title: "Technological Foresight",
                desc: "Integrating AI and blockchain to forecast market trends and secure immutable supply chain data.",
              },
              {
                title: "Heritage Mastery",
                desc: "Protecting the ancient wisdom of Indian spice cultivation through modern scientific validation.",
              },
            ].map((v) => (
              <StaggerItem key={v.title} className="border-t-2 border-brand pt-5 md:pt-6">
                <h3 className="font-bold text-ink text-[20px] lg:text-[22px] tracking-[-0.02em] leading-[1.3]">{v.title}</h3>
                <p className="text-body text-[16px] leading-[1.65] mt-2 md:mt-3">{v.desc}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </>
  );
}
