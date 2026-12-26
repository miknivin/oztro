import Link from "next/link";
import { ChevronRight, Package } from "lucide-react";
import { card, primaryBtn } from "../section";
import { StatusBadge } from "./AccountShell";
import { money } from "../../../data/checkout";
import { formatDate, orderStatusMeta, toneCls } from "../../../data/account";
import type { OrderSummary } from "../../../lib/customer-store";

/* ── My orders: newest first, each linking to its order page ── */
export function OrdersList({ orders }: { orders: OrderSummary[] }) {
  if (!orders.length) {
    return (
      <div className="bg-white border border-line rounded-[20px] px-6 py-12 md:py-16 text-center">
        <span className="bg-brand-soft text-brand rounded-full size-14 inline-flex items-center justify-center">
          <Package className="size-6" strokeWidth={1.9} aria-hidden />
        </span>
        <h2 className="font-bold text-ink text-[22px] md:text-[24px] tracking-[-0.02em] leading-[1.25] mt-5">No orders yet</h2>
        <p className="text-body text-[16px] leading-[1.7] mt-2">Orders you place appear here, with their progress.</p>
        <Link href="/shop" className={`${primaryBtn} mt-6`}>
          Go to the shop
        </Link>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3" aria-label="Your orders">
      {orders.map((o) => {
        const status = orderStatusMeta[o.status];
        const items = o.items.map((i) => `${i.qty} × ${i.name}`).join(", ");
        return (
          <li key={o.reference}>
            <Link
              href={`/account/orders/${o.reference}`}
              className={`${card} group flex items-center gap-4 px-5 py-4 sm:px-6 sm:py-5`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="font-bold text-ink text-[16px] leading-6 tracking-[0.02em] tabular-nums">{o.reference}</span>
                  <StatusBadge label={status.label} cls={toneCls[status.tone]} />
                  {o.paymentStatus === "refunded" && <StatusBadge label="Refunded" cls={toneCls.neutral} />}
                </div>
                <p className="text-body text-[15px] leading-6 mt-1.5 truncate">{items}</p>
                <p className="text-subtle text-[14px] leading-5 mt-0.5">Placed {formatDate(o.placedAt)}</p>
              </div>
              <span className="font-bold text-ink text-[16px] leading-6 shrink-0">{money(o.total)}</span>
              <ChevronRight className="size-5 text-subtle shrink-0 group-hover:text-brand transition-colors" aria-hidden />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
