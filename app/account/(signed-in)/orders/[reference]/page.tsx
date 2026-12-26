import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrderDetail } from "@/app/components/account/OrderDetail";
import { ORDER_REFERENCE } from "@/data/account";
import { requireCustomer } from "@/lib/customer-session";
import { customerOrder } from "@/lib/customer-store";

type Props = { params: Promise<{ reference: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Order ${(await params).reference} — OZTTRO` };
}

/* Only the signed-in customer's own orders: anyone else's is "not found" */
export default async function OrderPage({ params }: Props) {
  const { reference } = await params;
  const customer = await requireCustomer(`/account/orders/${encodeURIComponent(reference)}`);
  if (!ORDER_REFERENCE.test(reference)) notFound();
  const order = await customerOrder(customer, reference);
  if (!order) notFound();
  return <OrderDetail order={order} />;
}
