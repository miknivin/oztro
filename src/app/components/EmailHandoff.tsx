"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { primaryBtn, secondaryBtn } from "./section";
import { INBOX_EMAIL } from "../../data/inbox";

/* ── "Send the email" step ─────────────────────────────────────
   Shown after a form is submitted while submissions still travel by
   email: gives the reference, reopens the email and copies its text. */
export function EmailHandoff({
  title, what, reference, href, copyText, headingLevel = "h2", children,
}: {
  title: string;
  /* "order" or "enquiry", used in the sentence below the title */
  what: string;
  reference: string;
  href: string;
  copyText: string;
  headingLevel?: "h2" | "h3";
  children?: ReactNode;
}) {
  const Heading = headingLevel;
  const heading = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* Clipboard blocked; the email link is still there */
    }
  };

  return (
    <div>
      <span className="bg-live-soft text-live rounded-full size-14 flex items-center justify-center">
        <Mail className="size-6" strokeWidth={1.9} aria-hidden />
      </span>
      <Heading
        ref={heading}
        tabIndex={-1}
        className="font-bold text-ink text-[24px] md:text-[28px] tracking-[-0.025em] leading-[1.2] mt-5 outline-none"
      >
        {title}
      </Heading>
      <p className="text-body text-[16px] leading-[1.7] mt-3 max-w-[560px]">
        Your {what} details are ready in your email app, addressed to{" "}
        <span className="font-semibold text-ink break-words">{INBOX_EMAIL}</span>. Send it to complete your {what}, and
        quote the reference below if you contact us about it.
      </p>

      <div className="flex items-center justify-between gap-4 bg-mist rounded-[14px] px-5 py-4 mt-6">
        <span className="text-body text-[15px]">Reference</span>
        <span className="font-bold text-ink text-[17px] tracking-[0.02em] tabular-nums">{reference}</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <a href={href} className={`${primaryBtn} gap-2`}>
          <Mail className="size-[18px]" aria-hidden />
          Open email again
        </a>
        <button type="button" onClick={copy} className={`${secondaryBtn} gap-2`}>
          {copied ? <Check className="size-[18px]" aria-hidden /> : <Copy className="size-[18px]" aria-hidden />}
          <span aria-live="polite">{copied ? "Copied" : "Copy details"}</span>
        </button>
      </div>

      {children}
    </div>
  );
}
