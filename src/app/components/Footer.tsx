"use client";

import { useState } from "react";
import Link from "next/link";
import imgOzttro from "../../imports/Home/050501e02414c271f1c74ea4920a4ce4b3740e30.png";
import { addressLines, business, policyLinks } from "../../data/business";

const headingCls = "font-bold text-ink text-[15px] leading-6";
const itemCls = "py-1.5 text-body text-[15px] leading-6 hover:text-brand transition-colors";

const companyLinks = [
  { href: "/about", label: "About Us" },
  { href: "/service", label: "Services" },
  { href: "/shop", label: "Shop" },
  { href: "/contact", label: "Contact Us" },
];

export function Footer() {
  const [email, setEmail] = useState("");

  return (
    <footer className="bg-white border-t border-line pt-14 md:pt-20">
      <div className="page-container">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10 pb-12 md:pb-16">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-4 flex flex-col gap-4">
            <img src={typeof imgOzttro === "string" ? imgOzttro : imgOzttro.src} alt="OZTTRO" className="h-[48px] w-auto self-start -ml-[7px]" />
            <p className="text-body text-[15px] leading-6 max-w-[320px]">
              Elevating the world's spice markets through technological precision and agricultural integrity.
            </p>
            {/* Legal name, address and email: required on the site by Razorpay and the E-Commerce Rules */}
            <address className="not-italic text-subtle text-[14px] leading-[1.6] max-w-[320px]">
              <span className="block font-semibold text-ink">{business.legalName}</span>
              {addressLines.join(", ")}
              <a href={`mailto:${business.email}`} className="block mt-1 text-body hover:text-brand transition-colors">
                {business.email}
              </a>
            </address>
          </div>

          {/* Company */}
          <nav aria-label="Company" className="lg:col-span-2 flex flex-col gap-3">
            <p className={headingCls}>Company</p>
            <ul className="flex flex-col">
              {companyLinks.map((l) => (
                <li key={l.href} className="flex">
                  <Link href={l.href} className={itemCls}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Policies */}
          <nav aria-label="Policies" className="lg:col-span-2 flex flex-col gap-3">
            <p className={headingCls}>Policies</p>
            <ul className="flex flex-col">
              {policyLinks.map((l) => (
                <li key={l.href} className="flex">
                  <Link href={l.href} className={itemCls}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Newsletter */}
          <div className="col-span-2 lg:col-span-4 flex flex-col gap-3">
            <p className={headingCls}>Newsletter</p>
            <p className="py-1.5 text-body text-[15px] leading-6">Receive global spice market insights monthly.</p>
            <div className="flex items-center bg-white border border-line rounded-full p-1.5 focus-within:border-brand transition-colors md:max-w-[440px]">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                aria-label="Email"
                className="flex-1 min-w-0 bg-transparent px-4 py-2 text-[16px] leading-6 text-ink placeholder-subtle outline-none"
              />
              <button aria-label="Subscribe" className="bg-brand text-white rounded-full size-10 shrink-0 flex items-center justify-center cursor-pointer hover:bg-brand-dark transition-colors">
                <svg width="17" height="14" viewBox="0 0 19 16" fill="none" aria-hidden>
                  <path d="M0 16V0L19 8L0 16V16M2 13L13.85 8L2 3V6.5L8 8L2 9.5V13V13M2 13V8V3V6.5V6.5V9.5V9.5V13V13" fill="currentColor" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-line py-7 flex flex-col sm:flex-row sm:justify-between gap-2">
          <p className="font-medium text-subtle text-[13px] leading-5">
            © 2026 {business.legalName}. All rights reserved.
          </p>
          <p className="font-medium text-subtle text-[13px] leading-5">FSSAI Lic. No. {business.fssai}</p>
        </div>
      </div>
    </footer>
  );
}
