"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { secondaryBtn } from "../section";
import { signOut } from "../post-json";

const tabs = [
  { href: "/account", label: "My orders", match: (p: string) => p === "/account" || p.startsWith("/account/orders") },
  { href: "/account/details", label: "My details", match: (p: string) => p.startsWith("/account/details") },
];

export function AccountTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="My account" className="flex gap-6 border-b border-line mt-7">
      {tabs.map((t) => {
        const active = t.match(pathname);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={[
              "relative -mb-px py-3 text-[15px] leading-6 font-semibold transition-colors border-b-2",
              active ? "text-ink border-brand" : "text-subtle border-transparent hover:text-ink",
            ].join(" ")}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        void signOut("/");
      }}
      className={`${secondaryBtn} h-11 gap-2 disabled:opacity-60`}
    >
      <LogOut className="size-4" aria-hidden />
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
