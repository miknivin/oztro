import type { ReactNode } from "react";
import Link from "next/link";
import { Check, ChevronLeft, Truck } from "lucide-react";
import { StatusBadge } from "./AccountShell";
import { money } from "../../../data/checkout";
import { business, policyLinks } from "../../../data/business";
import { ORDER_STEPS, formatDate, orderStatusMeta, paymentStatusMeta, toneCls, type OrderStep } from "../../../data/account";
import type { CustomerOrder } from "../../../lib/customer-store";

/* ── One order, as the customer sees it ────────────────────────
   Its progress, what's in it, where it goes and how it was paid. Staff's
   notes and the payment log stay in the admin panel. */

const stepLabel: Record<OrderStep, string> = { placed: "Placed", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered" };

function Box({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`bg-white border border-line rounded-[20px] p-5 sm:p-7 ${className}`}>
      <h2 className="font-bold text-ink text-[18px] md:text-[19px] tracking-[-0.02em] leading-7">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Progress({ order }: { order: CustomerOrder }) {
  const current = ORDER_STEPS.indexOf(order.status as OrderStep);
  return (
    <ol className="grid grid-cols-4" aria-label="Order progress">
      {ORDER_STEPS.map((step, i) => {
        const done = i <= current;
        const at = done ? order.reached[step] : undefined;
        return (
          <li key={step} className="relative flex flex-col items-center text-center" aria-current={i === current ? "step" : undefined}>
            {/* The line to the next step */}
            {i < ORDER_STEPS.length - 1 && (
              <span aria-hidden className={`absolute top-4 left-1/2 w-full h-0.5 ${i < current ? "bg-brand" : "bg-line"}`} />
            )}
            <span
              className={[
                "relative z-10 size-8 rounded-full flex items-center justify-center text-[13px] font-bold",
                done ? "bg-brand text-white" : "bg-white border-2 border-line text-subtle",
              ].join(" ")}
            >
              {done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : i + 1}
            </span>
            <span className={`mt-2 text-[13px] sm:text-[14px] leading-5 font-semibold ${done ? "text-ink" : "text-subtle"}`}>
              {stepLabel[step]}
              <span className="sr-only">{done ? " (done)" : " (not yet)"}</span>
            </span>
            {at && <span className="text-[12px] sm:text-[13px] leading-5 text-subtle">{formatDate(at)}</span>}
          </li>
        );
      })}
    </ol>
  );
}

export function OrderDetail({ order }: { order: CustomerOrder }) {
  const status = orderStatusMeta[order.status];
  const payment = paymentStatusMeta[order.payment.status];
  const c = order.customer;
  /* Kochi, Kerala 682001 */
  const placeLine = [[c.city, c.state].filter(Boolean).join(", "), c.postalCode].filter(Boolean).join(" ");
  const refundPolicy = policyLinks.find((l) => l.href === "/refund-policy")!;

  return (
    <div>
      <Link href="/account" className="inline-flex items-center gap-1 text-[14px] leading-5 font-semibold text-brand hover:underline">
        <ChevronLeft className="size-4" aria-hidden />
        My orders
      </Link>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4">
        <h2 className="font-extrabold text-ink text-[24px] sm:text-[28px] tracking-[-0.02em] leading-[1.2] tabular-nums">{order.reference}</h2>
        <StatusBadge label={status.label} cls={toneCls[status.tone]} />
      </div>
      <p className="text-subtle text-[15px] leading-6 mt-1">
        {order.status === "awaiting_payment" ? "Started" : "Placed"} {formatDate(order.placedAt, true)}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start mt-6">
        <div className="lg:col-span-7 flex flex-col gap-5">
          <Box title="Progress">
            {order.status === "cancelled" ? (
              <p className="text-body text-[15px] leading-6">
                This order was cancelled{order.reached.cancelled ? ` on ${formatDate(order.reached.cancelled)}` : ""}.
                {order.payment.status === "refunded"
                  ? " Your payment has been refunded."
                  : order.payment.status === "paid"
                    ? <> Any refund follows our <Link href={refundPolicy.href} className="font-semibold text-brand hover:underline">{refundPolicy.label}</Link> policy.</>
                    : ""}
              </p>
            ) : order.status === "awaiting_payment" ? (
              <p className="text-body text-[15px] leading-6">
                We haven&apos;t received the payment for this order. If you paid, it updates here within a few minutes, once
                Razorpay confirms it. Please don&apos;t pay again.
              </p>
            ) : (
              <Progress order={order} />
            )}
            {(order.shipment.carrier || order.shipment.trackingNumber) && (
              <div className="flex items-start gap-3 bg-mist rounded-[14px] px-4 py-3.5 mt-5">
                <Truck className="size-5 text-brand shrink-0 mt-0.5" aria-hidden />
                <p className="text-body text-[15px] leading-6">
                  {order.shipment.carrier ? <>Sent with <strong className="font-semibold text-ink">{order.shipment.carrier}</strong>. </> : null}
                  {order.shipment.trackingNumber && (
                    <>
                      Tracking number:{" "}
                      <strong className="font-semibold text-ink tabular-nums break-all">{order.shipment.trackingNumber}</strong>
                    </>
                  )}
                </p>
              </div>
            )}
          </Box>

          <Box title="Items">
            <ul className="flex flex-col divide-y divide-line">
              {order.items.map((i) => (
                <li key={i.name} className="flex justify-between gap-4 py-3 first:pt-0">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink text-[15px] leading-6">{i.name}</p>
                    <p className="text-subtle text-[14px] leading-5">
                      {i.netWeight ? `Net Wt. ${i.netWeight} · ` : ""}
                      {i.qty} × {money(i.unitPrice)}
                    </p>
                  </div>
                  <span className="font-semibold text-ink text-[15px] leading-6 shrink-0">{money(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="border-t border-line mt-3 pt-4 flex flex-col gap-2.5 text-[15px] leading-6">
              <div className="flex justify-between gap-4">
                <dt className="text-body">Subtotal</dt>
                <dd className="font-semibold text-ink">{money(order.totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-body">Shipping</dt>
                <dd className="font-semibold text-ink">{money(order.totals.shipping, "Free")}</dd>
              </div>
              <div className="flex justify-between items-baseline gap-4 border-t border-line pt-3 mt-1">
                <dt className="font-bold text-ink">Total</dt>
                <dd className="font-extrabold text-ink text-[19px]">{money(order.totals.total)}</dd>
              </div>
            </dl>
          </Box>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-5">
          <Box title="Delivery address">
            <address className="not-italic text-body text-[15px] leading-6">
              <span className="font-semibold text-ink">{c.name}</span>
              {c.company && <><br />{c.company}</>}
              <br />
              {c.address1}
              {c.address2 && <><br />{c.address2}</>}
              {placeLine && <><br />{placeLine}</>}
              <br />
              {c.country}
              <br />
              {c.phone}
            </address>
            {c.gstin && <p className="text-subtle text-[14px] leading-5 mt-3">GSTIN {c.gstin}</p>}
            {c.notes && (
              <p className="text-body text-[14px] leading-5 mt-3">
                <span className="font-semibold text-ink">Delivery instructions:</span> {c.notes}
              </p>
            )}
          </Box>

          <Box title="Payment">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-body text-[15px] leading-6">Online, through Razorpay</span>
              <StatusBadge label={payment.label} cls={toneCls[payment.tone]} />
            </div>
            {order.payment.paymentId && (
              <p className="text-subtle text-[14px] leading-5 mt-2 break-all">Payment ID {order.payment.paymentId}</p>
            )}
          </Box>

          <Box title="Need help?">
            <p className="text-body text-[15px] leading-6">
              Write to us at{" "}
              <a href={`mailto:${business.email}?subject=${encodeURIComponent(`Order ${order.reference}`)}`} className="font-semibold text-brand hover:underline break-all">
                {business.email}
              </a>{" "}
              and quote <span className="font-semibold text-ink tabular-nums">{order.reference}</span>. Returns and refunds follow our{" "}
              <Link href={refundPolicy.href} className="font-semibold text-brand hover:underline">{refundPolicy.label}</Link> policy.
            </p>
          </Box>
        </div>
      </div>
    </div>
  );
}
