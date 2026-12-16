"use client";

import svgPaths from "../../imports/Service/svg-e6cgud15vi";
import { FadeUp, FadeLeft, FadeRight, Stagger, StaggerItem } from "./animations";
import { Eyebrow, IconTile, Pipeline, card, h2Cls } from "./section";

/* ─── Section 1 — Core Export Services ─────────────────────── */
const services = [
  {
    d: svgPaths.p1901f300, vw: "0 0 27.5 27.5",
    title: "Premium Spice Exporting",
    desc: "World-class export of AAA-grade spices including Cardamom, Turmeric, and Black Pepper with verified origins.",
  },
  {
    d: svgPaths.p29083e80, vw: "0 0 25 25",
    title: "Strategic Global Sourcing",
    desc: "A vast network of farmers and cooperatives across multiple continents, securing direct-from-origin pricing.",
  },
  {
    d: svgPaths.p1ec38700, vw: "0 0 20 25",
    title: "Export Documentation",
    desc: "Full handling of international customs, phytosanitary requirements, and trade finance documentation.",
  },
  {
    d: svgPaths.pc00c480, vw: "0 0 27.5 20",
    title: "International Logistics",
    desc: "End-to-end supply chain management with priority shipping lanes and real-time shipment monitoring.",
  },
  {
    d: svgPaths.peca8400, vw: "0 0 25 22.5",
    title: "Quality & Processing",
    desc: "Climate-controlled processing units ensuring the highest purity standards and laboratory testing.",
  },
  {
    d: svgPaths.pe8b9c80, vw: "0 0 25 20",
    title: "Private Label & Bulk",
    desc: "Customized packaging and private labeling services for global retail chains and hospitality giants.",
  },
];

function CoreExportServices() {
  return (
    <section className="pt-[112px] lg:pt-[152px] pb-16 md:pb-24">
      <div className="page-container">
        {/* Header */}
        <FadeUp className="flex flex-col items-center text-center mb-10 md:mb-16 gap-4">
          <Eyebrow>SERVICE ECOSYSTEM</Eyebrow>
          <h1 className="font-extrabold text-ink text-[36px] sm:text-[46px] lg:text-[60px] tracking-[-0.035em] leading-[1.1] text-balance max-w-[820px]">
            Integrated Export Infrastructure
          </h1>
        </FadeUp>

        {/* Cards grid */}
        <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {services.map((s) => (
            <StaggerItem key={s.title} className="h-full">
              <div className={`${card} h-full p-6 md:p-8 lg:p-9 flex sm:flex-col gap-5 sm:gap-6`}>
                <IconTile d={s.d} vw={s.vw} />
                <div>
                  <h3 className="font-bold text-ink text-[19px] md:text-[22px] tracking-[-0.02em] leading-[1.3]">
                    {s.title}
                  </h3>
                  <p className="text-body text-[15px] md:text-[16px] leading-[1.65] mt-2">
                    {s.desc}
                  </p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ─── Section 2 — Who We Serve Globally ────────────────────── */
const partners = [
  { d: svgPaths.p3eedaa00, vw: "0 0 30.1408 27", label: "FOOD DISTRIBUTORS" },
  { d: svgPaths.p3399c200, vw: "0 0 25.5 24", label: "SPICE BRANDS" },
  { d: svgPaths.pbe0f218, vw: "0 0 32.9636 28.5", label: "RETAIL CHAINS" },
  { d: svgPaths.pc611100, vw: "0 0 30 27", label: "WHOLESALE MARKETS" },
  { d: svgPaths.p36df7c0, vw: "0 0 30 27", label: "IMPORT COMPANIES" },
  { d: svgPaths.p280a6f80, vw: "0 0 22.5 30", label: "HOSPITALITY GROUPS" },
];

function WhoWeServe() {
  return (
    <section className="bg-mist py-16 md:py-24">
      <div className="page-container">
        <FadeUp className="flex flex-col items-center text-center mb-10 md:mb-14 gap-3">
          <Eyebrow>STRATEGIC PARTNERS</Eyebrow>
          <h2 className={h2Cls}>Who We Serve Globally</h2>
        </FadeUp>
        <Stagger fast className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
          {partners.map((p) => (
            <StaggerItem key={p.label} className="h-full">
              {/* Icon and label start at the same height in every card */}
              <div className={`${card} h-full flex flex-col items-center gap-4 pt-8 pb-7 px-3 text-center`}>
                <svg className="w-8 h-8 shrink-0 text-brand" viewBox={p.vw} fill="none" aria-hidden>
                  <path d={p.d} fill="currentColor" />
                </svg>
                <span className="font-bold text-ink text-[12px] lg:text-[13px] tracking-[0.02em] leading-[18px]">
                  {p.label}
                </span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ─── Section 3 — Real-Time Logistics Monitoring ───────────── */
function LogisticsMonitoring() {
  return (
    <section className="py-16 md:py-24">
      <div className="page-container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 lg:items-center">
          {/* Left text */}
          <FadeLeft>
            <h2 className={h2Cls}>Real-Time Logistics Monitoring</h2>
            <p className="text-body text-[16px] md:text-[18px] leading-[1.7] mt-5">
              Our proprietary "Atlas" system allows Ozttro partners to monitor every stage of their shipment with blockchain-backed traceability and real-time sensor data.
            </p>
            {/* Feature rows */}
            <div className="flex flex-col gap-5 mt-8">
              {[
                {
                  dot: true,
                  title: "Live Tracking Active",
                  desc: "GPS monitored cold-chain containers.",
                },
                {
                  d: svgPaths.p382b1fc0, vw: "0 0 22 16",
                  title: "Automated Customs",
                  desc: "Pre-cleared documentation for 120+ ports.",
                },
              ].map((f) => (
                <div key={f.title} className="flex items-center gap-4">
                  <div className={`${f.dot ? "bg-live-soft" : "bg-brand-soft text-brand"} rounded-full size-12 flex items-center justify-center shrink-0`}>
                    {f.dot ? (
                      <span className="bg-live rounded-full size-3" />
                    ) : (
                      <svg className="w-5 h-4" viewBox={f.vw} fill="none" aria-hidden>
                        <path d={f.d} fill="currentColor" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-ink text-[16px] leading-6">{f.title}</p>
                    <p className="text-body text-[15px] leading-6">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </FadeLeft>

          {/* Right — shipment card */}
          <FadeRight className="bg-brand-soft rounded-[20px] md:rounded-[28px] p-2.5 sm:p-8 lg:p-10">
            <div className="bg-white rounded-[12px] sm:rounded-[16px] p-[18px] sm:p-8 flex flex-col gap-7 shadow-[0_24px_48px_-28px_rgba(12,35,80,0.35)]">
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-subtle text-[12px] leading-5 sm:tracking-[0.04em]">
                  ACTIVE SHIPMENT: #OZT-7822
                </span>
                <span className="bg-live-soft text-[#0a6b3c] font-bold text-[12px] leading-4 px-2.5 sm:px-3 py-1.5 rounded-full">
                  IN TRANSIT
                </span>
              </div>

              {/* Origin → Destination */}
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-subtle text-[13px] leading-5">Origin</p>
                  <p className="font-bold text-ink text-[19px] sm:text-[24px] lg:text-[20px] xl:text-[26px] tracking-[-0.025em] leading-[1.3]">Kochi, IN</p>
                </div>
                <svg className="w-5 h-7 shrink-0 text-brand" viewBox="0 0 20 30" fill="none" aria-hidden>
                  <path d={svgPaths.p9d63b80} fill="currentColor" />
                </svg>
                <div className="text-right">
                  <p className="text-subtle text-[13px] leading-5">Destination</p>
                  <p className="font-bold text-ink text-[19px] sm:text-[24px] lg:text-[20px] xl:text-[26px] tracking-[-0.025em] leading-[1.3]">Rotterdam, NL</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-brand-soft rounded-full h-2 overflow-hidden">
                <div className="h-full w-[65%] rounded-full bg-brand" />
              </div>

              {/* Sensor data */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {[
                  { label: "TEMP", value: "22.4° C" },
                  { label: "HUMIDITY", value: "58%" },
                ].map((s) => (
                  <div key={s.label} className="bg-mist border border-line rounded-[12px] p-4">
                    <p className="font-semibold text-subtle text-[12px] leading-5 tracking-[0.04em]">{s.label}</p>
                    <p className="font-bold text-ink text-[18px] leading-7">{s.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </FadeRight>
        </div>
      </div>
    </section>
  );
}

/* ─── Section 4 — Export Pipeline ──────────────────────────── */
const pipeline = [
  { d: svgPaths.p2d4ee00, vw: "0 0 25 25", label: "1. Sourcing", desc: "Direct sourcing from audited farm networks." },
  { d: svgPaths.p718edc0, vw: "0 0 22.5713 22.5", label: "2. Inspection", desc: "Lab testing for moisture, oil, and purity." },
  { d: svgPaths.p1ee3ab40, vw: "0 0 22.5398 23.1324", label: "3. Processing", desc: "Climate-controlled sorting and cleaning." },
  { d: svgPaths.peca8400, vw: "0 0 25 22.5", label: "4. Documentation", desc: "Export compliance and shipping prep." },
  { d: svgPaths.pc00c480, vw: "0 0 27.5 20", label: "5. Logistics", desc: "Priority global freight with live tracking." },
  { d: svgPaths.p38c2e700, vw: "0 0 25.0938 20", label: "6. Delivery", desc: "Door-to-door fulfillment at your warehouse." },
];

function ExportPipeline() {
  return (
    <section className="bg-mist py-16 md:py-24">
      <div className="page-container">
        <Pipeline steps={pipeline} />
      </div>
    </section>
  );
}

/* ─── Page root ─────────────────────────────────────────────── */
export function ServicePage() {
  return (
    <>
      <CoreExportServices />
      <WhoWeServe />
      <LogisticsMonitoring />
      <ExportPipeline />
    </>
  );
}
