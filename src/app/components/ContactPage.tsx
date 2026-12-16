"use client";

import { useState } from "react";
import svgPaths from "../../imports/Service-1/svg-yea6q3n5is";
import imgBgImport from "../../imports/Service-1/20c995e05f4af85773a76fa4bb2f523b14d8726b.png";

const imgBg = typeof imgBgImport === "string" ? imgBgImport : imgBgImport.src;
import { FadeUp, FadeLeft, FadeRight, Stagger, StaggerItem } from "./animations";
import { Eyebrow, IconTile, card, primaryBtn, secondaryBtn } from "./section";

/* ── Reusable labelled field wrapper ────────────────────────── */
function Field({ label, className = "", children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`flex flex-col gap-2 ${className}`}>
      <span className="font-semibold text-ink text-[14px] leading-5">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full bg-mist border border-line rounded-[12px] px-4 py-3 font-normal text-ink text-[16px] leading-6 placeholder-subtle outline-none focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/10 transition-colors";

/* ── Contact form section ───────────────────────────────────── */
function EnquiryForm() {
  const [form, setForm] = useState({
    name: "", company: "", email: "", country: "", product: "", message: "",
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Trade Enquiry from ${form.name}${form.company ? " – " + form.company : ""}`
    );
    const body = encodeURIComponent(
      `Full Name: ${form.name}\n` +
      `Company: ${form.company}\n` +
      `Email: ${form.email}\n` +
      `Country: ${form.country}\n` +
      `Product Requirement: ${form.product}\n\n` +
      `Message:\n${form.message}`
    );
    window.location.href = `mailto:ozttroexport@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <FadeLeft className="flex flex-col">
      {/* Form — stretches so its card ends level with the info column */}
      <form id="enquiry" className="scroll-mt-[100px] bg-white border border-line rounded-[20px] p-5 py-6 sm:p-8 flex flex-col flex-1 gap-5" onSubmit={handleSubmit}>
        {/* Row 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-5">
          <Field label="Full Name">
            <input className={inputCls} placeholder="John Doe" value={form.name} onChange={set("name")} />
          </Field>
          <Field label="Company Name">
            <input className={inputCls} placeholder="Global Trade Inc." value={form.company} onChange={set("company")} />
          </Field>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-5">
          <Field label="Email Address">
            <input type="email" className={inputCls} placeholder="john@company.com" value={form.email} onChange={set("email")} />
          </Field>
          <Field label="Country">
            <input className={inputCls} placeholder="e.g. United Kingdom" value={form.country} onChange={set("country")} />
          </Field>
        </div>

        {/* Product requirement */}
        <Field label="Product Requirement">
          <input className={inputCls} placeholder="e.g. Bulk Green Cardamom 8mm" value={form.product} onChange={set("product")} />
        </Field>

        {/* Message */}
        <Field label="Message" className="flex-1">
          <textarea
            className={inputCls + " min-h-[132px] flex-1 resize-y"}
            placeholder="Detail your specific export needs..."
            value={form.message}
            onChange={set("message")}
          />
        </Field>

        {/* Submit */}
        <button type="submit" className={`${primaryBtn} w-full sm:w-fit sm:px-10`}>
          Send Enquiry
        </button>
      </form>
    </FadeLeft>
  );
}

/* ── Contact info cards ─────────────────────────────────────── */
function InfoCard({ d, vw, label, value }: { d: string; vw: string; label: string; value: string }) {
  return (
    <div className={`${card} h-full p-5 md:p-6 flex items-center sm:flex-col sm:items-start lg:flex-row lg:items-center xl:flex-col xl:items-start gap-4`}>
      <IconTile d={d} vw={vw} />
      <div className="min-w-0">
        <p className="font-semibold text-subtle text-[12px] leading-5 tracking-[0.04em]">{label}</p>
        <p className="font-bold text-ink text-[16px] md:text-[17px] tracking-[-0.01em] leading-6 break-words">{value}</p>
      </div>
    </div>
  );
}

const infoCards = [
  { d: svgPaths.p2b19980, vw: "0 0 25 20", label: "EMAIL INQUIRY", value: "ozttroexport@gmail.com" },
  { d: svgPaths.p297b0200, vw: "0 0 22.5 22.5", label: "GLOBAL OPERATIONS", value: "+91 9876 543 210" },
  { d: svgPaths.p682b940, vw: "0 0 20 25", label: "HEADQUARTERS", value: "Kerala, India" },
  { d: svgPaths.p126cb000, vw: "0 0 25 25", label: "INSTANT SUPPORT", value: "WhatsApp Support" },
];

/* ── HQ detail card ─────────────────────────────────────────── */
function HQCard() {
  return (
    <div className="bg-brand-soft rounded-[20px] p-6 py-8 md:p-9 flex flex-col flex-1 gap-6">
      <div>
        <Eyebrow>GLOBAL HEADQUARTERS</Eyebrow>
        <h3 className="font-bold text-ink text-[22px] md:text-[28px] tracking-[-0.025em] leading-[1.25] mt-2 text-balance">
          OZTTRO Exports Private Limited
        </h3>
      </div>

      <div className="flex flex-col gap-3.5">
        {[
          {
            d: svgPaths.p1869180, vw: "0 0 16 20",
            text: "Building 42A, Export Zone Road, Kochi - 682030, Kerala, India.",
          },
          {
            d: svgPaths.p256e1340, vw: "0 0 20 20",
            text: "Mon - Sat: 09:00 - 18:00 (IST)",
          },
          {
            d: svgPaths.p13e73800, vw: "0 0 20 16",
            text: "ozttroexport@gmail.com",
          },
        ].map((row) => (
          <div key={row.text} className="flex items-start gap-3.5">
            <svg className="size-[18px] mt-[3px] shrink-0 text-brand" viewBox={row.vw} fill="none" aria-hidden>
              <path d={row.d} fill="currentColor" />
            </svg>
            <p className="text-ink text-[16px] leading-6 min-w-0 break-words">{row.text}</p>
          </div>
        ))}
      </div>

      <a
        href="https://www.google.com/maps/place/10%C2%B006'42.3%22N+76%C2%B028'35.8%22E/@10.1117487,76.474022,17z/data=!3m1!4b1!4m4!3m3!8m2!3d10.1117487!4d76.4765969!18m1!1e1?entry=ttu&g_ep=EgoyMDI2MDYxMC4wIKXMDSoASAFQAw%3D%3D"
        target="_blank"
        rel="noopener noreferrer"
        className={`${secondaryBtn} w-full mt-auto`}
      >
        Get Directions
      </a>
    </div>
  );
}

/* ── CTA banner ─────────────────────────────────────────────── */
function CTABanner() {
  return (
    <section className="py-16 md:py-24">
      <div className="page-container">
        <div className="relative rounded-[20px] md:rounded-[28px] overflow-hidden bg-brand px-6 py-14 md:px-12 md:py-24 flex flex-col items-center text-center">
          {/* Background texture */}
          <img
            src={imgBg}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-multiply pointer-events-none"
          />

          <div className="relative z-10 flex flex-col items-center">
            <FadeUp>
              <h2 className="font-extrabold text-white text-[34px] sm:text-[46px] lg:text-[64px] tracking-[-0.035em] leading-[1.1] max-w-[860px] text-balance">
                Start Your Global Trade Journey With Ozttro
              </h2>
            </FadeUp>
            <FadeUp delay={0.15}>
              <p className="text-white text-[16px] md:text-[18px] leading-[1.7] max-w-[600px] mt-5 text-balance">
                The world's most premium kitchens and industries await the aroma of Kerala. Let's facilitate your expansion.
              </p>
            </FadeUp>
            <FadeUp delay={0.25}>
              <a href="#enquiry" className="inline-flex items-center justify-center bg-white rounded-full px-8 py-4 mt-8 md:mt-10 font-bold text-brand-dark text-[16px] md:text-[18px] leading-6 hover:bg-brand-soft transition-colors cursor-pointer">
                Request a Global Quote
              </a>
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Page root ──────────────────────────────────────────────── */
export function ContactPage() {
  return (
    <>
      {/* Main two-column section */}
      <section className="bg-mist pt-[100px] lg:pt-[136px] pb-16 md:pb-24">
        <div className="page-container">
          {/* Heading */}
          <FadeUp className="mb-8 md:mb-12">
            <h1 className="font-extrabold text-ink text-[36px] sm:text-[46px] xl:text-[56px] tracking-[-0.035em] leading-[1.1]">
              Global Enquiry Desk
            </h1>
            <p className="text-body text-[16px] md:text-[17px] leading-[1.7] mt-4 max-w-[520px]">
              Submit your bulk requirement and our trade specialists will get back to you within 4 hours.
            </p>
          </FadeUp>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            {/* Left — form */}
            <EnquiryForm />

            {/* Right — info cards + HQ */}
            <FadeRight className="flex flex-col gap-4 md:gap-6">
              <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
                {infoCards.map((c) => (
                  <StaggerItem key={c.label}>
                    <InfoCard {...c} />
                  </StaggerItem>
                ))}
              </Stagger>
              <HQCard />
            </FadeRight>
          </div>
        </div>
      </section>

      <CTABanner />
    </>
  );
}
