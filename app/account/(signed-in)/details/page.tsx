import type { Metadata } from "next";
import { DetailsForm } from "@/app/components/account/DetailsForm";
import { requireCustomer } from "@/lib/customer-session";

export const metadata: Metadata = { title: "My details — OZTTRO" };

export default async function MyDetails() {
  const { id: _id, ...profile } = await requireCustomer("/account/details");
  return <DetailsForm profile={profile} />;
}
