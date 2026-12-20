"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Banknote, ChevronRight, CreditCard, ShoppingBag } from "lucide-react";
import { BulkEnquiryButton } from "./BulkEnquiry";
import { Combobox } from "./Combobox";
import { EmailHandoff } from "./EmailHandoff";
import { QtyStepper } from "./QtyStepper";
import { primaryBtn } from "./section";
import {
  Field, PhoneInput, countryOptions, emailError, formatPhone, inputCls, phoneError, useForm, type Errors,
} from "./form";
import { DEFAULT_COUNTRY, getCountry, regions } from "../../data/countries";
import {
  MAX_QTY, money, orderMailto, orderRef, orderSubject, orderText, orderTotals,
  type Order, type PaymentMethod,
} from "../../data/checkout";
import { deliveryWindow } from "../../data/business";
import { copyableEmail } from "../../data/inbox";
import { formatPrice, type Product } from "../../data/products";

/* ── Form model and validation ─────────────────────────────── */
type CheckoutForm = {
  email: string;
  phone: string;
  country: string;
  name: string;
  company: string;
  gstin: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
  notes: string;
};

const emptyForm: CheckoutForm = {
  email: "", phone: "", country: DEFAULT_COUNTRY, name: "", company: "", gstin: "", address1: "", address2: "",
  city: "", state: "", postalCode: "", notes: "",
};

/* Top-to-bottom order of the fields, so focus lands on the first error */
const fieldOrder: (keyof CheckoutForm)[] = [
  "email", "phone", "country", "name", "company", "gstin", "address1", "address2", "city", "state", "postalCode", "notes",
];

const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

function validate(f: CheckoutForm): Errors<CheckoutForm> {
  const e: Errors<CheckoutForm> = {};
  const india = f.country === "IN";
  const region = regions[f.country];

  e.email = emailError(f.email);
  e.phone = phoneError(f.country, f.phone);
  if (!getCountry(f.country)) e.country = "Select your country";
  if (f.name.trim().length < 2) e.name = "Enter your full name";
  if (india && f.gstin.trim() && !GSTIN.test(f.gstin.trim().toUpperCase())) e.gstin = "Enter a valid 15-character GSTIN";
  if (!f.address1.trim()) e.address1 = "Enter your house number and street";
  if (!f.city.trim()) e.city = "Enter your city";
  if (region && !f.state) e.state = `Select your ${region.label.toLowerCase()}`;

  const pc = india ? f.postalCode.replace(/\s/g, "") : f.postalCode.trim();
  if (india && !pc) e.postalCode = "Enter your PIN code";
  else if (india && !/^[1-9]\d{5}$/.test(pc)) e.postalCode = "Enter a 6-digit PIN code";
  else if (!india && pc && !/^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/.test(pc)) e.postalCode = "Enter a valid postal code";

  return e;
}

function Panel({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="bg-white border border-line rounded-[20px] p-5 sm:p-7 md:p-8">
      <h2 id={id} className="flex items-center gap-3 font-bold text-ink text-[19px] md:text-[21px] tracking-[-0.02em] leading-7">
        <span className="bg-brand-soft text-brand rounded-full size-8 text-[14px] font-bold flex items-center justify-center shrink-0">
          {step}
        </span>
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/* ── Payment: COD now, online once the Razorpay keys arrive ── */
function PayOnlineDisabled() {
  const [show, setShow] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const tipId = useId();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    /* Disabled radios don't receive hover, focus or taps, so the row carries the tooltip */
    <div
      tabIndex={0}
      aria-describedby={tipId}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(timer.current);
        setShow(true);
      }}
      onPointerLeave={(e) => e.pointerType === "mouse" && setShow(false)}
      onPointerUp={(e) => {
        if (e.pointerType === "mouse") return;
        setShow(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setShow(false), 2500);
      }}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
      onKeyDown={(e) => e.key === "Escape" && setShow(false)}
      className="relative flex items-center gap-4 rounded-[14px] border-2 border-line px-4 py-4 cursor-not-allowed select-none outline-none focus-visible:ring-4 focus-visible:ring-brand/15"
    >
      <input
        type="radio"
        name="payment"
        value="online"
        disabled
        tabIndex={-1}
        aria-describedby={tipId}
        className="size-5 accent-brand cursor-not-allowed"
      />
      <span className="flex-1 font-semibold text-subtle text-[16px] leading-6">Pay online</span>
      <CreditCard className="size-6 text-subtle/70" strokeWidth={1.75} aria-hidden />

      <span
        role="tooltip"
        id={tipId}
        className={[
          "pointer-events-none absolute z-10 left-1/2 bottom-[calc(100%+10px)] -translate-x-1/2",
          "w-max max-w-[min(300px,calc(100vw-48px))] text-center",
          "bg-ink text-white text-[13px] leading-5 font-semibold rounded-[10px] px-3.5 py-2 shadow-[0_10px_28px_-10px_rgba(12,35,80,0.5)]",
          "transition-[opacity,translate] duration-150 motion-reduce:transition-none",
          show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1",
        ].join(" ")}
      >
        Online payment disabled temporarily
        <span aria-hidden className="absolute left-1/2 top-full -translate-x-1/2 border-[6px] border-transparent border-t-ink" />
      </span>
    </div>
  );
}

/* Policy links open in a new tab so the half-filled form isn't lost */
function PolicyLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} target="_blank" rel="noopener" className="font-semibold text-brand hover:underline">
      {children}
    </Link>
  );
}

/* ── Order summary ─────────────────────────────────────────── */
function Summary({
  product, qty, onQty, locked, shippingFee,
}: { product: Product; qty: number; onQty: (n: number) => void; locked: boolean; shippingFee: number | null }) {
  const totals = orderTotals(product, qty, shippingFee);
  const img = product.images[0];
  return (
    <div className="bg-white border border-line rounded-[20px] p-5 sm:p-7">
      <h2 className="font-bold text-ink text-[19px] md:text-[21px] tracking-[-0.02em] leading-7">Order summary</h2>

      <div className="flex gap-4 mt-5">
        <div className="bg-pack rounded-[14px] overflow-hidden size-[84px] shrink-0">
          <img src={`${img.base}-320.webp`} alt="" className="w-full h-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <Link
            href={`/shop/${product.slug}`}
            className="font-bold text-ink text-[16px] leading-[1.35] hover:text-brand transition-colors"
          >
            {product.name}
          </Link>
          <p className="text-subtle text-[14px] leading-5 mt-1">
            Net Wt. {product.netWeight}
            {product.price !== null && ` · ${formatPrice(product.price)} each`}
          </p>
          <div className="mt-3">
            <QtyStepper value={qty} onChange={onQty} max={MAX_QTY} disabled={locked} />
          </div>
        </div>
      </div>

      <dl className="border-t border-line mt-6 pt-5 flex flex-col gap-3 text-[15px] leading-6">
        <div className="flex justify-between gap-4">
          <dt className="text-body">Subtotal</dt>
          <dd className="font-semibold text-ink text-right">{money(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-body">Shipping</dt>
          <dd className="font-semibold text-ink text-right">{money(totals.shipping, "Free")}</dd>
        </div>
        <div className="flex justify-between items-baseline gap-4 border-t border-line pt-4 mt-1">
          <dt className="font-bold text-ink text-[17px]">Total</dt>
          <dd className={`text-ink text-right ${totals.total === null ? "font-semibold" : "font-extrabold text-[22px]"}`}>
            {money(totals.total)}
          </dd>
        </div>
      </dl>

      <p className="border-t border-line mt-5 pt-4 text-[14px] leading-5 text-subtle">
        Usually delivered in {deliveryWindow}. Free cancellation until dispatch.{" "}
        <PolicyLink href="/shipping-policy">Delivery details</PolicyLink>
      </p>

      <p className="mt-3 text-[14px] leading-5 text-subtle">
        Ordering in bulk?{" "}
        <BulkEnquiryButton product={product} className="font-semibold text-brand hover:underline">
          Send an enquiry
        </BulkEnquiryButton>
      </p>
    </div>
  );
}

/* ── After placing: the order goes out as an email ─────────── */
function Placed({ order, onEdit }: { order: Order; onEdit: () => void }) {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <section className="bg-white border border-line rounded-[20px] p-6 sm:p-8 md:p-10">
      <EmailHandoff
        title="Send the email to place your order"
        what="order"
        reference={order.ref}
        href={orderMailto(order)}
        copyText={copyableEmail(orderSubject(order), orderText(order))}
      >
        <button
          type="button"
          onClick={onEdit}
          className="mt-6 text-brand font-semibold text-[15px] leading-6 hover:underline cursor-pointer"
        >
          Edit order details
        </button>
      </EmailHandoff>
    </section>
  );
}

/* ── Page ──────────────────────────────────────────────────── */
export function CheckoutPage({
  product, initialQty, shippingFee,
}: { product: Product | null; initialQty: number; shippingFee: number | null }) {
  const [qty, setQty] = useState(initialQty);
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [placed, setPlaced] = useState<Order | null>(null);
  const f = useForm(emptyForm, validate, fieldOrder, "co");

  if (!product) return <EmptyCheckout />;
  if (!product.inStock) return <EmptyCheckout soldOut={product} />;

  const { form, bind, errorFor: err } = f;
  const country = getCountry(form.country);
  const india = form.country === "IN";
  const region = regions[form.country];
  const totals = orderTotals(product, qty, shippingFee);

  const changeCountry = (code: string) => {
    f.setForm((v) => (v.country === code ? v : { ...v, country: code, state: "" }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.check()) return;

    const c = getCountry(form.country)!;
    const order: Order = {
      ref: orderRef(),
      placedAt: new Date().toISOString(),
      payment,
      items: [{ slug: product.slug, name: product.name, netWeight: product.netWeight, qty, unitPrice: product.price }],
      totals,
      customer: {
        email: form.email.trim(),
        phone: formatPhone(c.code, c.dial, form.phone),
        name: form.name.trim(),
        company: form.company.trim(),
        address1: form.address1.trim(),
        address2: form.address2.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: india ? form.postalCode.replace(/\s/g, "") : form.postalCode.trim().toUpperCase(),
        country: c.name,
        countryCode: c.code,
        gstin: india ? form.gstin.trim().toUpperCase() : "",
        notes: form.notes.trim(),
      },
    };
    setPlaced(order);
    window.location.href = orderMailto(order);
  };

  return (
    <section className="bg-mist pt-[92px] lg:pt-[120px] pb-16 md:pb-24">
      <div className="page-container">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[14px] leading-5 text-subtle min-w-0">
          <Link href="/shop" className="hover:text-brand transition-colors shrink-0">Shop</Link>
          <ChevronRight className="size-4 shrink-0" aria-hidden />
          <Link href={`/shop/${product.slug}`} className="hover:text-brand transition-colors truncate">{product.name}</Link>
          <ChevronRight className="size-4 shrink-0" aria-hidden />
          <span className="text-ink font-medium shrink-0" aria-current="page">Checkout</span>
        </nav>
        <h1 className="font-extrabold text-ink text-[32px] sm:text-[40px] tracking-[-0.035em] leading-[1.1] mt-5">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start mt-8">
          {/* Summary comes first on small screens, sits on the right on desktop */}
          <aside aria-label="Order summary" className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:sticky lg:top-[104px]">
            <Summary product={product} qty={qty} onQty={setQty} locked={placed !== null} shippingFee={shippingFee} />
          </aside>

          {placed ? (
            <div className="max-lg:order-first lg:col-span-7 lg:row-start-1">
              <Placed order={placed} onEdit={() => setPlaced(null)} />
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="lg:col-span-7 lg:row-start-1 flex flex-col gap-6">
              <Panel step={1} title="Contact">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
                  <Field id="co-email" label="Email address" required error={err("email")}>
                    <input
                      {...bind("email")}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      aria-required
                      placeholder="name@example.com"
                      className={inputCls(!!err("email"))}
                    />
                  </Field>
                  <Field id="co-phone" label="Phone number" required error={err("phone")}>
                    <PhoneInput
                      {...bind("phone")}
                      dial={country?.dial ?? "91"}
                      invalid={!!err("phone")}
                      aria-required
                      placeholder={india ? "98765 43210" : "Phone number"}
                    />
                  </Field>
                </div>
              </Panel>

              <Panel step={2} title="Delivery address">
                <div className="grid grid-cols-1 sm:grid-cols-6 gap-x-4 gap-y-5">
                  <Field id="co-country" label="Country / Region" required error={err("country")} className="sm:col-span-6">
                    <Combobox
                      id="co-country"
                      labelId="co-country-label"
                      value={form.country}
                      onChange={changeCountry}
                      options={countryOptions}
                      placeholder="Select country"
                      searchPlaceholder="Search countries"
                      emptyText="No country found"
                      invalid={!!err("country")}
                      describedBy={err("country") ? "co-country-error" : undefined}
                      className={inputCls(!!err("country"))}
                    />
                  </Field>

                  <Field id="co-name" label="Full name" required error={err("name")} className="sm:col-span-6">
                    <input {...bind("name")} autoComplete="name" aria-required className={inputCls(!!err("name"))} />
                  </Field>

                  <Field id="co-company" label="Company" className={india ? "sm:col-span-3" : "sm:col-span-6"}>
                    <input {...bind("company")} autoComplete="organization" className={inputCls()} />
                  </Field>
                  {india && (
                    <Field id="co-gstin" label="GSTIN" error={err("gstin")} className="sm:col-span-3">
                      <input
                        {...bind("gstin")}
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        maxLength={15}
                        placeholder="For a GST invoice"
                        className={`${inputCls(!!err("gstin"))} uppercase placeholder:normal-case`}
                      />
                    </Field>
                  )}

                  <Field id="co-address1" label="Address" required error={err("address1")} className="sm:col-span-6">
                    <input
                      {...bind("address1")}
                      autoComplete="address-line1"
                      aria-required
                      placeholder="Flat / house no., building, street"
                      className={inputCls(!!err("address1"))}
                    />
                  </Field>
                  <Field id="co-address2" label="Area, landmark" className="sm:col-span-6">
                    <input
                      {...bind("address2")}
                      autoComplete="address-line2"
                      placeholder="Locality, area or nearby landmark"
                      className={inputCls()}
                    />
                  </Field>

                  <Field id="co-city" label="City" required error={err("city")} className="sm:col-span-2">
                    <input {...bind("city")} autoComplete="address-level2" aria-required className={inputCls(!!err("city"))} />
                  </Field>

                  {region ? (
                    <Field id="co-state" label={region.label} required error={err("state")} className="sm:col-span-2">
                      <Combobox
                        id="co-state"
                        labelId="co-state-label"
                        value={form.state}
                        onChange={(v) => f.set("state", v)}
                        options={region.options.map((o) => ({ value: o, label: o }))}
                        placeholder="Select"
                        searchPlaceholder={`Search ${region.label.toLowerCase()}s`}
                        emptyText={`No ${region.label.toLowerCase()} found`}
                        invalid={!!err("state")}
                        describedBy={err("state") ? "co-state-error" : undefined}
                        className={inputCls(!!err("state"))}
                      />
                    </Field>
                  ) : (
                    <Field id="co-state" label="State / Province" className="sm:col-span-2">
                      <input {...bind("state")} autoComplete="address-level1" className={inputCls()} />
                    </Field>
                  )}

                  <Field
                    id="co-postalCode"
                    label={india ? "PIN code" : "Postal code"}
                    required={india}
                    error={err("postalCode")}
                    className="sm:col-span-2"
                  >
                    <input
                      {...bind("postalCode")}
                      autoComplete="postal-code"
                      inputMode={india ? "numeric" : "text"}
                      maxLength={india ? 7 : 10}
                      aria-required={india || undefined}
                      className={inputCls(!!err("postalCode"))}
                    />
                  </Field>

                  <Field id="co-notes" label="Delivery instructions" className="sm:col-span-6">
                    <textarea
                      {...bind("notes")}
                      rows={3}
                      placeholder="Best time to deliver, gate code, etc."
                      className={`${inputCls()} min-h-[96px] resize-y`}
                    />
                  </Field>
                </div>
              </Panel>

              <Panel step={3} title="Payment">
                <fieldset>
                  <legend className="sr-only">Payment method</legend>
                  <div className="flex flex-col gap-3">
                    <label className="flex items-center gap-4 rounded-[14px] border-2 border-brand bg-brand-soft/40 px-4 py-4 cursor-pointer">
                      <input
                        type="radio"
                        name="payment"
                        value="cod"
                        checked={payment === "cod"}
                        onChange={() => setPayment("cod")}
                        className="size-5 accent-brand cursor-pointer"
                      />
                      <span className="flex-1 font-semibold text-ink text-[16px] leading-6">Cash on Delivery</span>
                      <Banknote className="size-6 text-brand" strokeWidth={1.75} aria-hidden />
                    </label>
                    <PayOnlineDisabled />
                  </div>
                </fieldset>
              </Panel>

              <button type="submit" className={`${primaryBtn} w-full h-14`}>
                Place order{totals.total !== null && ` · ${formatPrice(totals.total)}`}
              </button>
              <p className="-mt-2 text-center text-[14px] leading-5 text-subtle">
                By placing this order you agree to our{" "}
                <PolicyLink href="/terms">Terms &amp; Conditions</PolicyLink> and{" "}
                <PolicyLink href="/refund-policy">Cancellation &amp; Refund Policy</PolicyLink>.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/* No product, or one that staff marked out of stock in the admin panel */
function EmptyCheckout({ soldOut }: { soldOut?: Product }) {
  return (
    <section className="bg-mist pt-[92px] lg:pt-[120px] pb-16 md:pb-24">
      <div className="page-container">
        <div className="bg-white border border-line rounded-[20px] px-6 py-12 md:py-16 text-center max-w-[560px] mx-auto">
          <span className="bg-brand-soft text-brand rounded-full size-14 inline-flex items-center justify-center">
            <ShoppingBag className="size-6" strokeWidth={1.9} aria-hidden />
          </span>
          <h1 className="font-bold text-ink text-[26px] md:text-[30px] tracking-[-0.025em] leading-[1.2] mt-5">
            {soldOut ? `${soldOut.name} is out of stock` : "Nothing to check out yet"}
          </h1>
          <p className="text-body text-[16px] leading-[1.7] mt-3">
            {soldOut
              ? "We can't take orders for it right now. Please check back soon."
              : "Pick a product from the shop to start an order."}
          </p>
          <Link href={soldOut ? `/shop/${soldOut.slug}` : "/shop"} className={`${primaryBtn} mt-7`}>
            {soldOut ? "Back to the product" : "Go to the shop"}
          </Link>
        </div>
      </div>
    </section>
  );
}
