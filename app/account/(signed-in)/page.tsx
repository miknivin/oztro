import type { Metadata } from "next";
import { OrdersList } from "@/app/components/account/OrdersList";
import { requireCustomer } from "@/lib/customer-session";
import { customerOrders } from "@/lib/customer-store";

export const metadata: Metadata = { title: "My orders — OZTTRO" };

export default async function MyOrders() {
  const customer = await requireCustomer("/account");
  return <OrdersList orders={await customerOrders(customer)} />;
}
