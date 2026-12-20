import Link from "next/link";
import type { ReactNode } from "react";
import { Eyebrow } from "./section";
import { addressLines, business, hoursText, policy, policyLinks, telHref } from "../../data/business";

/* ── Layout for the policy pages ───────────────────────────────
   Plain server-rendered text: no animation, so the policies are readable
   straight away and by any checker that fetches the page. */

export type LegalSection = { id: string; title: string; content: ReactNode };

/* Spacing and link styles for the policy text */
const prose =
  "text-body text-[16px] leading-[1.75] [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mt-2 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-ink [&_a]:font-semibold [&_a]:text-brand [&_a]:underline-offset-2 [&_a:hover]:underline";

const updatedLabel = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

/* Who to contact, as the last section of every policy */
export function ContactDetails() {
  return (
    <address className="not-italic mt-4 rounded-[16px] border border-line bg-mist p-5 text-[15px] leading-[1.7] text-body">
      <strong className="block text-ink">{business.legalName}</strong>
      {addressLines.map((l) => (
        <span key={l} className="block">{l}</span>
      ))}
      <span className="block mt-2">
        Email: <a href={`mailto:${business.email}`}>{business.email}</a>
      </span>
      {business.phone && (
        <span className="block">
          Phone: <a href={telHref(business.phone)}>{business.phone}</a>
        </span>
      )}
      <span className="block">Hours: {hoursText}</span>
    </address>
  );
}

/* Required by the Consumer Protection (E-Commerce) Rules, 2020 and the IT Rules */
export function GrievanceOfficer() {
  const name = business.grievanceOfficer.name;
  return (
    <>
      <p>
        If you have a complaint about an order, a product or how we handle your personal data, and we haven&apos;t
        resolved it, write to our Grievance Officer. We acknowledge complaints within {policy.grievanceAckHours} hours and
        aim to resolve them within one month.
      </p>
      <address className="not-italic mt-4 rounded-[16px] border border-line bg-mist p-5 text-[15px] leading-[1.7] text-body">
        <strong className="block text-ink">Grievance Officer{name ? `: ${name}` : ""}</strong>
        <span className="block">{business.legalName}</span>
        {addressLines.map((l) => (
          <span key={l} className="block">{l}</span>
        ))}
        <span className="block mt-2">
          Email: <a href={`mailto:${business.email}?subject=Grievance`}>{business.email}</a>
        </span>
        {business.phone && (
          <span className="block">
            Phone: <a href={telHref(business.phone)}>{business.phone}</a>
          </span>
        )}
      </address>
    </>
  );
}

export function LegalPage({
  title, intro, updated, path, summary, sections,
}: {
  title: string;
  intro: ReactNode;
  updated: string;
  /* This page's route, to leave it out of "Other policies" */
  path: string;
  /* Key points in a highlighted box above the full text */
  summary?: ReactNode;
  sections: LegalSection[];
}) {
  const others = policyLinks.filter((p) => p.href !== path);
  return (
    <>
      <section className="bg-mist pt-[100px] lg:pt-[136px] pb-10 md:pb-14">
        <div className="page-container">
          <Eyebrow>Policies</Eyebrow>
          <h1 className="font-extrabold text-ink text-[36px] sm:text-[46px] xl:text-[56px] tracking-[-0.035em] leading-[1.1] mt-3 text-balance">
            {title}
          </h1>
          <div className="text-body text-[16px] md:text-[17px] leading-[1.7] mt-4 max-w-[680px]">{intro}</div>
          <p className="text-subtle text-[14px] leading-5 mt-5">Last updated {updatedLabel(updated)}</p>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="page-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <nav aria-label="On this page" className="hidden lg:block lg:col-span-3">
            <div className="sticky top-[110px]">
              <p className="font-bold text-ink text-[14px] leading-5">On this page</p>
              <ol className="mt-3 flex flex-col gap-1 border-l border-line">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="block -ml-px border-l-2 border-transparent pl-4 py-1 text-[14px] leading-5 text-body hover:border-brand hover:text-brand transition-colors">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
              <p className="font-bold text-ink text-[14px] leading-5 mt-8">Other policies</p>
              <ul className="mt-3 flex flex-col gap-2">
                {others.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} className="text-[14px] leading-5 text-body hover:text-brand transition-colors">
                      {p.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <article className="lg:col-span-8 lg:col-start-5 max-w-[740px] min-w-0">
            {summary && (
              <div className="mb-10 rounded-[20px] bg-brand-soft p-6 md:p-7">
                <p className="font-bold text-ink text-[17px] leading-6">In short</p>
                <div className={`${prose} [&_ul]:mt-2`}>{summary}</div>
              </div>
            )}

            {sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className={`scroll-mt-[110px] ${i > 0 ? "mt-10 md:mt-12" : ""}`}>
                <h2 id={`${s.id}-h`} className="font-bold text-ink text-[22px] md:text-[24px] tracking-[-0.02em] leading-[1.3]">
                  {s.title}
                </h2>
                <div className={prose}>{s.content}</div>
              </section>
            ))}

            <nav aria-label="Other policies" className="mt-14 border-t border-line pt-8 lg:hidden">
              <p className="font-bold text-ink text-[15px] leading-6">Other policies</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {others.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} className="inline-flex rounded-full border border-line px-4 py-2 text-[14px] font-semibold text-ink hover:border-brand hover:text-brand transition-colors">
                      {p.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </article>
        </div>
      </section>
    </>
  );
}
