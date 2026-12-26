import type { ReactNode } from "react";
import { AccountTabs, SignOutButton } from "./AccountNav";

/* ── My account: heading, who is signed in, the tabs ── */
export function AccountShell({ email, children }: { email: string; children: ReactNode }) {
  return (
    <section className="bg-mist pt-[92px] lg:pt-[120px] pb-16 md:pb-24 min-h-[70vh]">
      <div className="page-container">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="min-w-0">
            <h1 className="font-extrabold text-ink text-[32px] sm:text-[40px] tracking-[-0.035em] leading-[1.1]">My account</h1>
            <p className="text-body text-[15px] leading-6 mt-2 break-all">
              Signed in as <strong className="font-semibold text-ink">{email}</strong>
            </p>
          </div>
          <SignOutButton />
        </div>
        <AccountTabs />
        <div className="mt-6 md:mt-8">{children}</div>
      </div>
    </section>
  );
}

export function StatusBadge({ label, cls }: { label: string; cls: string }) {
  return <span className={`${cls} inline-flex items-center rounded-full px-2.5 py-0.5 text-[13px] leading-5 font-semibold whitespace-nowrap`}>{label}</span>;
}
