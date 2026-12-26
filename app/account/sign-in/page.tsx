import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInPage } from "@/app/components/account/SignInPage";
import { safeNext } from "@/data/account";
import { hasDatabase } from "@/lib/db";
import { accountsConfigured, currentCustomer } from "@/lib/customer-session";
import { mailConfigured } from "@/lib/mail";

export const metadata: Metadata = {
  title: "Sign in — OZTTRO",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function SignIn({ searchParams }: Props) {
  const raw = (await searchParams).next;
  const next = safeNext(Array.isArray(raw) ? raw[0] : raw);
  const available = hasDatabase() && accountsConfigured() && mailConfigured();
  /* Already signed in: straight on */
  if (available && (await currentCustomer())) redirect(next);
  return <SignInPage next={next} available={available} />;
}
