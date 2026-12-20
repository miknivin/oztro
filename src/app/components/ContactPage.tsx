"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import svgPaths from "../../imports/Service-1/svg-yea6q3n5is";
import imgBgImport from "../../imports/Service-1/20c995e05f4af85773a76fa4bb2f523b14d8726b.png";

const imgBg = typeof imgBgImport === "string" ? imgBgImport : imgBgImport.src;
import { FadeUp, FadeLeft, FadeRight, Stagger, StaggerItem } from "./animations";
import { Eyebrow, IconTile, card, primaryBtn, secondaryBtn } from "./section";
import { Field, FormAlert, Honeypot, SentPanel, emailError, honeypotValue, inputCls, useForm, type Errors } from "./form";
import { sendEnquiry } from "../../data/enquiries";
import { addressText, business, hoursText, telHref, whatsappHref } from "../../data/business";
import Link from "next/link";

/* ── Contact form section ───────────────────────────────────── */
type ContactForm = { name: string; company: string; email: string; country: string; product: string; message: string };

const contactOrder: (keyof ContactForm)[] = ["name", "company", "email", "country", "product", "message"];

function validateContact(f: ContactForm): Errors<ContactForm> {
  const e: Errors<ContactForm> = {};
  if (f.name.trim().length < 2) e.name = "Enter your full name";
  e.email = emailError(f.email);
  if (!f.message.trim()) e.message = "Tell us what you need";
  return e;
}

function EnquiryForm() {
  const { form, bind, errorFor: err, check, reset } = useForm<ContactForm>(
    { name: "", company: "", email: "", country: "", product: "", message: "" },
    validateContact,
    contactOrder,
    "contact",
  );

  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /* null until sent; then holds the admin panel's reference, if it gave one */
  const [sent, setSent] = useState<{ reference?: string } | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending || !check()) return;
    const website = honeypotValue(e.currentTarget);
    setSending(true);
    setError(null);
    const result = await sendEnquiry({
      type: "general",
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      country: form.country.trim(),
      productRequirement: form.product.trim(),
      message: form.message.trim(),
      source: window.location.origin + window.location.pathname,
      website,
    });
    setSending(false);
    if (result.ok) setSent({ reference: result.reference });
    else setError(result.error);
  };

  const cardCls = "scroll-mt-[100px] bg-white border border-line rounded-[20px] p-5 py-6 sm:p-8 flex flex-col flex-1";

  if (sent) {
    return (
      <FadeLeft className="flex flex-col">
        <div id="enquiry" className={`${cardCls} justify-center`}>
          <SentPanel
            title="Enquiry sent"
            text="Thank you. Our trade specialists will get back to you within 4 hours."
            reference={sent.reference}
          >
            <button
              type="button"
              onClick={() => {
                reset();
                setSent(null);
              }}
              className={`${secondaryBtn} mt-7`}
            >
              Send another enquiry
            </button>
          </SentPanel>
        </div>
      </FadeLeft>
    );
  }

  return (
    <FadeLeft className="flex flex-col">
      {/* Form — stretches so its card ends level with the info column */}
      <form id="enquiry" noValidate aria-busy={sending} className={`${cardCls} relative gap-5`} onSubmit={handleSubmit}>
        <Honeypot />
        {/* Row 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-5">
          <Field id="contact-name" label="Full Name" required error={err("name")}>
            <input {...bind("name")} autoComplete="name" aria-required className={inputCls(!!err("name"))} placeholder="John Doe" />
          </Field>
          <Field id="contact-company" label="Company Name">
            <input {...bind("company")} autoComplete="organization" className={inputCls()} placeholder="Global Trade Inc." />
          </Field>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-5">
          <Field id="contact-email" label="Email Address" required error={err("email")}>
            <input {...bind("email")} type="email" inputMode="email" autoComplete="email" aria-required className={inputCls(!!err("email"))} placeholder="john@company.com" />
          </Field>
          <Field id="contact-country" label="Country">
            <input {...bind("country")} autoComplete="country-name" className={inputCls()} placeholder="e.g. United Kingdom" />
          </Field>
        </div>

        {/* Product requirement */}
        <Field id="contact-product" label="Product Requirement">
          <input {...bind("product")} className={inputCls()} placeholder="e.g. Bulk Green Cardamom 8mm" />
        </Field>

        {/* Message */}
        <Field id="contact-message" label="Message" required error={err("message")} className="flex-1">
          <textarea
            {...bind("message")}
            aria-required
            className={`${inputCls(!!err("message"))} min-h-[132px] flex-1 resize-y`}
            placeholder="Detail your specific export needs..."
          />
        </Field>

        {error && <FormAlert>{error}</FormAlert>}

        {/* Submit */}
        <button
          type="submit"
          disabled={sending}
          className={`${primaryBtn} w-full sm:w-fit sm:px-10 gap-2 disabled:opacity-75 disabled:cursor-wait`}
        >
          {sending && <LoaderCircle className="size-[18px] animate-spin motion-reduce:animate-none" aria-hidden />}
          {sending ? "Sending…" : "Send Enquiry"}
        </button>
      </form>
    </FadeLeft>
  );
}

/* ── Contact info cards ─────────────────────────────────────── */
type Info = { d: string; vw: string; label: string; value: string; href?: string };

function InfoCard({ d, vw, label, value, href }: Info) {
  return (
    <div className={`${card} h-full p-5 md:p-6 flex items-center sm:flex-col sm:items-start lg:flex-row lg:items-center xl:flex-col xl:items-start gap-4`}>
      <IconTile d={d} vw={vw} />
      <div className="min-w-0">
        <p className="font-semibold text-subtle text-[12px] leading-5 tracking-[0.04em]">{label}</p>
        <p className="font-bold text-ink text-[16px] md:text-[17px] tracking-[-0.01em] leading-6 break-words">
          {href ? (
            <a
              href={href}
              {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="hover:text-brand transition-colors"
            >
              {value}
            </a>
          ) : (
            value
          )}
        </p>
      </div>
    </div>
  );
}

/* Phone and WhatsApp appear once their numbers are set in business.ts */
const infoCards: Info[] = [
  { d: svgPaths.p2b19980, vw: "0 0 25 20", label: "EMAIL INQUIRY", value: business.email, href: `mailto:${business.email}` },
  ...(business.phone
    ? [{ d: svgPaths.p297b0200, vw: "0 0 22.5 22.5", label: "CALL US", value: business.phone, href: telHref(business.phone) }]
    : []),
  { d: svgPaths.p682b940, vw: "0 0 20 25", label: "HEADQUARTERS", value: `${business.address.city}, ${business.address.state}, India` },
  ...(business.whatsapp
    ? [{ d: svgPaths.p126cb000, vw: "0 0 25 25", label: "INSTANT SUPPORT", value: "Chat on WhatsApp", href: whatsappHref(business.whatsapp) }]
    : []),
];

/* ── HQ detail card ─────────────────────────────────────────── */
function HQCard() {
  return (
    <div className="bg-brand-soft rounded-[20px] p-6 py-8 md:p-9 flex flex-col flex-1 gap-6">
      <div>
        <Eyebrow>GLOBAL HEADQUARTERS</Eyebrow>
        <h3 className="font-bold text-ink text-[22px] md:text-[28px] tracking-[-0.025em] leading-[1.25] mt-2 text-balance">
          {business.legalName}
        </h3>
      </div>

      <div className="flex flex-col gap-3.5">
        {[
          {
            d: svgPaths.p1869180, vw: "0 0 16 20",
            text: addressText,
          },
          {
            d: svgPaths.p256e1340, vw: "0 0 20 20",
            text: hoursText,
          },
          {
            d: svgPaths.p13e73800, vw: "0 0 20 16",
            text: business.email,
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
        href={business.mapsUrl}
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
            <p className="text-subtle text-[15px] leading-6 mt-3 max-w-[560px]">
              Question about an order you placed? See our{" "}
              <Link href="/shipping-policy" className="font-semibold text-brand hover:underline">Shipping &amp; Delivery</Link> and{" "}
              <Link href="/refund-policy" className="font-semibold text-brand hover:underline">Cancellation &amp; Refund</Link>{" "}
              policies, or email us with your order reference.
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
