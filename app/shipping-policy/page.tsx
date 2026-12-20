import { ShippingPolicy } from "@/app/components/policies/ShippingPolicy";
import { deliveryWindow } from "@/data/business";

export const metadata = {
  title: "Shipping & Delivery Policy — OZTTRO",
  description: `How and when OZTTRO delivers orders: usually within ${deliveryWindow} across India, with tracking. Bulk delivery times depend on quantity and distance.`,
};

export default function Page() {
  return <ShippingPolicy />;
}
