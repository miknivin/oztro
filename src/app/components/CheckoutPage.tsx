"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, CreditCard, ShoppingBag, UserRound } from "lucide-react";
import { AddressFields } from "./AddressFields";
import { BulkEnquiryButton } from "./BulkEnquiry";
import { postJson as post, signOut } from "./post-json";
import { preloadSignIn, useSignIn } from "./account/SignIn";
import { QtyStepper } from "./QtyStepper";
import { loadRazorpay, openRazorpay, preloadRazorpay, type RazorpaySuccess } from "./razorpay-checkout";
import { primaryBtn, secondaryBtn } from "./section";
import { Field, FormAlert, PhoneInput, SentPanel, formatPhone, inputCls, useForm } from "./form";
import { getCountry } from "../../data/countries";
import { profileForm, signInHref, type CustomerProfile } from "../../data/account";
import {
  checkoutErrors, checkoutFields, money, orderTotals, type CheckoutForm, type CheckoutInput, type ConfirmInput,
  type StartPayment,
} from "../../data/checkout";
import { deliveryWindow } from "../../data/business";
import { formatPrice, type Product } from "../../data/products";

/* ── Form model: starts from the details saved to the customer's account, if signed in ── */
const startForm = (c: CustomerProfile | null): CheckoutForm =>
  c ? { ...profileForm(c), email: c.email, notes: "" } : { ...profileForm(noProfile), email: "", notes: "" };

const noProfile: CustomerProfile = {
  email: "", name: "", phone: "", company: "", gstin: "",
  address: { address1: "", address2: "", city: "", state: "", postalCode: "", country: "", countryCode: "" },
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* idle → starting (saving the order) → paying (Razorpay's window is open) → confirming → placed */
type Stage = "idle" | "starting" | "paying" | "confirming";
type Placed = { reference: string; unconfirmed?: boolean };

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

/* ── Payment: online through Razorpay; there is no Cash on Delivery ── */
function PaymentInfo({ blocked }: { blocked: string | null }) {
  if (blocked) {
    return (
      <div className="rounded-[14px] border-2 border-line bg-mist px-4 py-4 text-[15px] leading-6 text-body">
        <p>{blocked}</p>
        <p className="mt-2">
          You can still{" "}
          <Link href="/contact" className="font-semibold text-brand hover:underline">
            send us an enquiry
          </Link>{" "}
          and we&apos;ll get back to you.
        </p>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-4 rounded-[14px] border-2 border-brand bg-brand-soft/40 px-4 py-4">
      <CreditCard className="size-6 text-brand shrink-0" strokeWidth={1.75} aria-hidden />
      <p className="font-semibold text-ink text-[16px] leading-6">Pay online</p>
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
  product, qty, onQty, locked, shippingFee, maxQty,
}: { product: Product; qty: number; onQty: (n: number) => void; locked: boolean; shippingFee: number | null; maxQty: number }) {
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
            <QtyStepper value={qty} onChange={onQty} max={maxQty} disabled={locked} />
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

/* ── After paying ──────────────────────────────────────────── */
function PlacedPanel({ placed }: { placed: Placed }) {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <section className="bg-white border border-line rounded-[20px] p-6 sm:p-8 md:p-10">
      <SentPanel
        title={placed.unconfirmed ? "Payment received" : "Thank you, your order is placed"}
        text={
          placed.unconfirmed
            ? "Razorpay took your payment, but we couldn't confirm the order on this page. Please don't pay again: your order appears in My orders as soon as Razorpay confirms the payment, usually within a few minutes. If it doesn't within a day, contact us with the reference below."
            : "We've received your payment, and Razorpay emails you a receipt. You can follow your order, and the courier's tracking details once it ships, in My orders."
        }
        reference={placed.reference}
      >
        <div className="flex flex-wrap gap-3 mt-7">
          <Link href={`/account/orders/${placed.reference}`} className={primaryBtn}>
            View your order
          </Link>
          <Link href="/shop" className={secondaryBtn}>
            Continue shopping
          </Link>
        </div>
      </SentPanel>
    </section>
  );
}

/* ── Page ──────────────────────────────────────────────────── */
export function CheckoutPage({
  product, customer, initialQty, shippingFee, maxQty, paymentOn,
}: {
  product: Product | null;
  /* The signed-in customer, if any. Anyone else fills in the form, then signs in when they press Pay. */
  customer: CustomerProfile | null;
  initialQty: number;
  shippingFee: number | null;
  maxQty: number;
  /* Staff switched online payment on and the site has its Razorpay keys */
  paymentOn: boolean;
}) {
  const [qty, setQty] = useState(initialQty);
  const openSignIn = useSignIn();
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Placed | null>(null);
  /* One per page load: paying again with the same details reuses the same order */
  const attemptId = useRef<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  /* The account this order goes to; null until they sign in */
  const [signedInAs, setSignedInAs] = useState<string | null>(customer?.email ?? null);
  const f = useForm(startForm(customer), checkoutErrors, checkoutFields, "co");

  if (!product) return <EmptyCheckout />;
  if (!product.inStock) return <EmptyCheckout soldOut={product} />;

  const { form, bind, errorFor: err } = f;
  const country = getCountry(form.country);
  const india = form.country === "IN";
  /* Back here after signing in on the sign-in page */
  const here = () => `${window.location.pathname}${window.location.search}`;
  const totals = orderTotals(product, qty, shippingFee);
  const busy = stage !== "idle";

  /* Why this product can't be paid for here, if it can't */
  const blocked = !paymentOn
    ? "We aren't taking orders online right now."
    : product.price === null
      ? "This product's price isn't confirmed yet, so it can't be paid for online."
      : shippingFee === null
        ? "The shipping fee isn't confirmed yet, so we can't take payment online."
        : null;

  /* Razorpay says the payment succeeded: have the server verify it and place the order */
  const confirm = async (reference: string, r: RazorpaySuccess) => {
    setStage("confirming");
    const body: ConfirmInput = {
      reference,
      razorpayOrderId: r.razorpay_order_id,
      razorpayPaymentId: r.razorpay_payment_id,
      razorpaySignature: r.razorpay_signature,
    };
    for (let tries = 0; tries < 3; tries++) {
      const res = await post<{ reference: string }>("/api/orders/confirm", body);
      if (res.ok) return setPlaced({ reference });
      if (res.status >= 400 && res.status < 500) break;
      await wait(1500);
    }
    /* The money has gone through at Razorpay; the admin's webhook will record it */
    setPlaced({ reference, unconfirmed: true });
  };

  /* Pay needs a signed-in customer: the pop-up emails a code to the form's email,
     and once it's entered the payment carries on, with everything filled in kept */
  const askSignIn = () => {
    if (!openSignIn) return window.location.assign(signInHref(here()));
    preloadRazorpay();
    openSignIn(here(), {
      email: form.email,
      onSignedIn: (email) => {
        setSignedInAs(email);
        f.set("email", email);
        void pay(email);
      },
    });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy || blocked || totals.total === null) return;
    setError(null);
    if (!f.check()) return;
    if (!signedInAs) return askSignIn();
    void pay(signedInAs);
  };

  /* `email`: the signed-in account's; the server uses that one whatever the form says */
  const pay = async (email: string) => {
    if (totals.total === null) return;
    setStage("starting");
    attemptId.current ??= crypto.randomUUID();
    const request: CheckoutInput = {
      productSlug: product.slug,
      qty,
      expectedTotal: totals.total,
      customer: { ...form, email },
      attemptId: attemptId.current,
      source: window.location.href,
    };
    const [start] = await Promise.all([post<StartPayment>("/api/orders", request), loadRazorpay().catch(() => {})]);
    if (!start.ok) {
      setStage("idle");
      /* Signed out meanwhile (another tab, or 30 days passed): sign in again and carry on */
      if (start.status === 401) {
        setSignedInAs(null);
        return askSignIn();
      }
      return setError(start.error);
    }
    if (start.data.paid) return setPlaced({ reference: start.data.reference });

    try {
      await loadRazorpay();
    } catch {
      setStage("idle");
      return setError("Razorpay's payment window couldn't load. Check your connection and try again.");
    }

    const { reference, razorpay } = start.data;
    const c = getCountry(form.country)!;
    let failure: string | null = null;
    setStage("paying");
    openRazorpay(
      {
        key: razorpay.keyId,
        amount: razorpay.amount,
        currency: razorpay.currency,
        order_id: razorpay.orderId,
        name: "OZTTRO",
        description: `${product.name} × ${qty}`,
        image: `${window.location.origin}/favicon.png`,
        prefill: { name: form.name.trim(), email, contact: formatPhone(c.code, c.dial, form.phone).replace(/\s/g, "") },
        notes: { orderRef: reference },
        theme: { color: "#0062ea" },
        handler: (r) => void confirm(reference, r),
        modal: {
          confirm_close: true,
          ondismiss: () => {
            setStage("idle");
            setError(
              failure
                ? `The payment didn't go through: ${failure.replace(/\.?$/, ".")} You haven't been charged. You can try again.`
                : "Payment cancelled. Your order is placed once the payment goes through.",
            );
          },
        },
      },
      (r) => {
        failure = r.error?.description ?? "the bank declined it";
      },
    );
  };

  /* Heading for the Pay button: load Razorpay, and the sign-in pop-up if it will be needed */
  const warmUp = () => {
    preloadRazorpay();
    if (!signedInAs) preloadSignIn();
  };

  const payLabel =
    stage === "starting" ? "Starting payment…"
    : stage === "paying" ? "Finish paying in the Razorpay window"
    : stage === "confirming" ? "Confirming your payment…"
    : `Pay${totals.total !== null ? ` ${formatPrice(totals.total)}` : ""}`;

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
            <Summary
              product={product}
              qty={qty}
              onQty={setQty}
              locked={busy || placed !== null}
              shippingFee={shippingFee}
              maxQty={maxQty}
            />
          </aside>

          {placed ? (
            <div className="max-lg:order-first lg:col-span-7 lg:row-start-1">
              <PlacedPanel placed={placed} />
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="lg:col-span-7 lg:row-start-1">
              {/* Details can't change while a payment is under way */}
              <fieldset disabled={busy} className="flex flex-col gap-6 min-w-0">
                <Panel step={1} title="Contact">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
                    {signedInAs ? (
                      /* The email is the sign-in, so it can't be changed here */
                      <div className="flex flex-col gap-2 min-w-0">
                        <p className="font-semibold text-ink text-[14px] leading-5">Email address</p>
                        <p className={`${inputCls()} flex items-center gap-2.5 text-body truncate`}>
                          <UserRound className="size-[18px] shrink-0 text-subtle" aria-hidden />
                          <span className="truncate">{signedInAs}</span>
                        </p>
                        <p className="text-[13px] leading-5 text-subtle">
                          Signed in.{" "}
                          <button
                            type="button"
                            disabled={signingOut}
                            onClick={() => {
                              setSigningOut(true);
                              /* Back to an empty checkout, so the next person doesn't see these details */
                              void signOut(here());
                            }}
                            className="text-[13px] leading-5 font-semibold text-brand hover:underline cursor-pointer disabled:opacity-60"
                          >
                            Not you? Sign out
                          </button>
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2 min-w-0">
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
                        <p className="text-[13px] leading-5 text-subtle">
                          When you pay, we email you a code to confirm it&apos;s yours. Ordered before?{" "}
                          {/* Signing in first reloads the page with their saved details */}
                          <button
                            type="button"
                            onPointerEnter={preloadSignIn}
                            onFocus={preloadSignIn}
                            onClick={() => (openSignIn ? openSignIn(here()) : window.location.assign(signInHref(here())))}
                            className="text-[13px] leading-5 font-semibold text-brand hover:underline cursor-pointer"
                          >
                            Sign in
                          </button>
                        </p>
                      </div>
                    )}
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
                  <p className="text-[14px] leading-5 text-subtle -mt-2 mb-5">We save these details to your account for next time.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-x-4 gap-y-5">
                    <AddressFields f={f} />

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
                  <PaymentInfo blocked={blocked} />
                </Panel>
              </fieldset>

              <div className="flex flex-col gap-4 mt-6">
                {error && <FormAlert>{error}</FormAlert>}
                <button
                  type="submit"
                  disabled={busy || blocked !== null}
                  aria-busy={busy || undefined}
                  onPointerEnter={blocked ? undefined : warmUp}
                  onFocus={blocked ? undefined : warmUp}
                  onTouchStart={blocked ? undefined : warmUp}
                  className={`${primaryBtn} w-full h-14 disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  {payLabel}
                </button>
                <p className="text-center text-[14px] leading-5 text-subtle">
                  By paying you agree to our{" "}
                  <PolicyLink href="/terms">Terms &amp; Conditions</PolicyLink> and{" "}
                  <PolicyLink href="/refund-policy">Cancellation &amp; Refund Policy</PolicyLink>.
                </p>
              </div>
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
