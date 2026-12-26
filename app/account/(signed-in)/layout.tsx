import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AccountShell } from "@/app/components/account/AccountShell";
import { currentCustomer } from "@/lib/customer-session";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/* Each page checks the sign-in itself (requireCustomer) and sends anyone
   signed out to sign in; the layout only adds the frame */
export default async function AccountLayout({ children }: { children: ReactNode }) {
  const customer = await currentCustomer();
  if (!customer) return children;
  return <AccountShell email={customer.email}>{children}</AccountShell>;
}
