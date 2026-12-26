"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import { SignInForm, useSignInFlow } from "./SignInForm";

/* ── The /account/sign-in page ─────────────────────────────────
   Sign-in usually opens as a pop-up (SignInDialog). This page is for direct
   links, and for pages that need a sign-in the server didn't find. */

const titleCls = "font-bold text-ink text-[26px] md:text-[30px] tracking-[-0.025em] leading-[1.2] mt-5";
const H1 = ({ children, className }: { children?: ReactNode; className?: string }) => <h1 className={className}>{children}</h1>;
const P = ({ children, className }: { children?: ReactNode; className?: string }) => <p className={className}>{children}</p>;

export function SignInPage({ next, available }: { next: string; available: boolean }) {
  const flow = useSignInFlow(next);
  return (
    <section className="bg-mist pt-[92px] lg:pt-[120px] pb-16 md:pb-24 min-h-[70vh]">
      <div className="page-container">
        <div className="bg-white border border-line rounded-[20px] p-6 sm:p-8 md:p-10 max-w-[480px] mx-auto">
          {available ? (
            <SignInForm flow={flow} Title={H1} Description={P} titleCls={titleCls} />
          ) : (
            <>
              <span className="bg-brand-soft text-brand rounded-full size-12 flex items-center justify-center">
                <Mail className="size-[22px]" strokeWidth={1.9} aria-hidden />
              </span>
              <h1 className={titleCls}>Sign-in isn&apos;t available right now</h1>
              <p className="text-body text-[16px] leading-[1.7] mt-3">
                Please try again later. You can still{" "}
                <Link href="/contact" className="font-semibold text-brand hover:underline">
                  send us an enquiry
                </Link>
                .
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
