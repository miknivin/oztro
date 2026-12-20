"use client";

import { useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronDown, LoaderCircle, X } from "lucide-react";
import { Combobox } from "./Combobox";
import { Eyebrow, primaryBtn, secondaryBtn } from "./section";
import {
  Field, FormAlert, Honeypot, PhoneInput, Select, SentPanel, control, countryOptions, emailError, formatPhone,
  honeypotValue, inputCls, phoneError, useForm, type Errors,
} from "./form";
import { DEFAULT_COUNTRY, getCountry } from "../../data/countries";
import { bulkUnits, sendEnquiry, type BulkUnit } from "../../data/enquiries";
import type { ProductOption } from "../../data/products";
import { useProductOptions } from "./ProductOptions";

/* ── Bulk enquiry pop-up ───────────────────────────────────────
   Loaded on demand by BulkEnquiryButton (BulkEnquiry.tsx). It stays mounted
   after the first open, so a draft is kept if the pop-up is closed before sending. */

type BulkForm = {
  product: string;
  quantity: string;
  unit: string;
  country: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
};

const fieldOrder: (keyof BulkForm)[] = ["product", "quantity", "country", "name", "company", "email", "phone", "message"];

const quantityOf = (v: string) => Number(v.replace(/,/g, "").trim());

function validate(f: BulkForm): Errors<BulkForm> {
  const e: Errors<BulkForm> = {};
  /* The list only offers live products; the server checks the slug against the catalogue */
  if (!f.product) e.product = "Select a product";
  if (!f.quantity.trim()) e.quantity = "Enter the quantity you need";
  else if (!(quantityOf(f.quantity) > 0)) e.quantity = "Enter a quantity above zero";
  if (!getCountry(f.country)) e.country = "Select your country";
  if (f.name.trim().length < 2) e.name = "Enter your full name";
  e.email = emailError(f.email);
  e.phone = phoneError(f.country, f.phone);
  return e;
}

export default function BulkEnquiryDialog({
  product, open, setOpen, returnFocus,
}: { product: ProductOption; open: boolean; setOpen: (open: boolean) => void; returnFocus: () => void }) {
  /* null until sent; then holds the admin panel's reference, if it gave one */
  const [sent, setSent] = useState<{ reference?: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const catalogue = useProductOptions();
  const options = catalogue.some((p) => p.slug === product.slug) ? catalogue : [product, ...catalogue];

  const f = useForm<BulkForm>(
    {
      product: product.slug, quantity: "", unit: "kg", country: DEFAULT_COUNTRY,
      name: "", company: "", email: "", phone: "", message: "",
    },
    validate,
    fieldOrder,
    "bulk",
  );
  const country = getCountry(f.form.country);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    /* After a sent enquiry the next one starts fresh; an unsent draft is kept */
    if (!next && sent) {
      setSent(null);
      f.reset();
    }
    if (!next) setError(null);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending || !f.check()) return;
    const c = getCountry(f.form.country)!;
    const website = honeypotValue(e.currentTarget);
    setSending(true);
    setError(null);
    const result = await sendEnquiry({
      type: "bulk",
      productSlug: f.form.product,
      quantity: quantityOf(f.form.quantity),
      unit: f.form.unit as BulkUnit,
      name: f.form.name.trim(),
      company: f.form.company.trim(),
      email: f.form.email.trim(),
      phone: formatPhone(c.code, c.dial, f.form.phone),
      countryCode: c.code,
      message: f.form.message.trim(),
      source: window.location.origin + pathname,
      website,
    });
    setSending(false);
    if (result.ok) setSent({ reference: result.reference });
    else setError(result.error);
  };

  const err = (k: keyof BulkForm) => f.errorFor(k);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-ink/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none" />
        <Dialog.Content
          ref={content}
          /* Focus the pop-up itself, not the first field, so phones don't open the keyboard straight away */
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            content.current?.focus();
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            returnFocus();
          }}
          className={[
            "fixed z-[70] flex flex-col bg-white outline-none shadow-[0_30px_80px_-20px_rgba(12,35,80,0.45)]",
            /* Bottom sheet on phones, centred card from sm up */
            "inset-x-0 bottom-0 max-h-[94svh] rounded-t-[24px]",
            "sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[min(680px,calc(100vw-48px))] sm:max-h-[calc(100svh-48px)] sm:rounded-[24px]",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-8",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-8 motion-reduce:animate-none",
          ].join(" ")}
        >
          <div className="flex items-start justify-between gap-4 px-5 sm:px-8 pt-6 sm:pt-7 pb-5 border-b border-line shrink-0">
            <div>
              <Eyebrow>Bulk orders</Eyebrow>
              <Dialog.Title className="font-bold text-ink text-[22px] sm:text-[26px] tracking-[-0.025em] leading-[1.2] mt-1.5">
                Request a bulk quote
              </Dialog.Title>
              <Dialog.Description className="text-body text-[15px] leading-6 mt-2 max-w-[480px]">
                Submit your bulk requirement and our trade specialists will get back to you within 4 hours.
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close"
              className="size-10 -mr-2 -mt-1 rounded-full flex items-center justify-center shrink-0 text-subtle hover:bg-mist hover:text-ink transition-colors cursor-pointer"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </div>

          {sent ? (
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-8 pt-7 pb-[max(1.75rem,env(safe-area-inset-bottom))]">
              <SentPanel
                headingLevel="h3"
                title="Enquiry sent"
                text="Thank you. Our trade specialists will get back to you within 4 hours."
                reference={sent.reference}
              >
                <Dialog.Close className={`${primaryBtn} mt-7 sm:px-10`}>Done</Dialog.Close>
              </SentPanel>
            </div>
          ) : (
            <form noValidate onSubmit={submit} aria-busy={sending} className="relative flex flex-col flex-1 min-h-0">
              <Honeypot />
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5 content-start">
                <Field id={f.id("product")} label="Product" required error={err("product")} className="sm:col-span-2">
                  <Select {...f.bind("product")} aria-required invalid={!!err("product")}>
                    {options.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field id={f.id("quantity")} label="Quantity" required error={err("quantity")}>
                  <div className={`${control(!!err("quantity"))} flex items-stretch`}>
                    <input
                      {...f.bind("quantity")}
                      inputMode="decimal"
                      autoComplete="off"
                      aria-required
                      placeholder="e.g. 500"
                      className="flex-1 min-w-0 bg-transparent px-4 py-3 outline-none placeholder-subtle"
                    />
                    <div className="relative border-l border-line shrink-0">
                      <select
                        id={f.id("unit")}
                        name="unit"
                        aria-label="Unit"
                        value={f.form.unit}
                        onChange={(e) => f.set("unit", e.target.value)}
                        className="h-full appearance-none bg-transparent pl-3.5 pr-9 text-ink font-semibold outline-none cursor-pointer"
                      >
                        {bulkUnits.map((u) => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-subtle" aria-hidden />
                    </div>
                  </div>
                </Field>

                <Field id={f.id("country")} label="Country" required error={err("country")}>
                  <Combobox
                    modal
                    id={f.id("country")}
                    labelId={`${f.id("country")}-label`}
                    value={f.form.country}
                    onChange={(v) => f.set("country", v)}
                    options={countryOptions}
                    placeholder="Select country"
                    searchPlaceholder="Search countries"
                    emptyText="No country found"
                    invalid={!!err("country")}
                    describedBy={err("country") ? `${f.id("country")}-error` : undefined}
                    className={inputCls(!!err("country"))}
                  />
                </Field>

                <Field id={f.id("name")} label="Full name" required error={err("name")}>
                  <input {...f.bind("name")} autoComplete="name" aria-required className={inputCls(!!err("name"))} />
                </Field>
                <Field id={f.id("company")} label="Company name">
                  <input {...f.bind("company")} autoComplete="organization" className={inputCls()} />
                </Field>

                <Field id={f.id("email")} label="Email address" required error={err("email")}>
                  <input
                    {...f.bind("email")}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    aria-required
                    placeholder="name@company.com"
                    className={inputCls(!!err("email"))}
                  />
                </Field>
                <Field id={f.id("phone")} label="Phone number" required error={err("phone")}>
                  <PhoneInput
                    {...f.bind("phone")}
                    dial={country?.dial ?? "91"}
                    invalid={!!err("phone")}
                    aria-required
                    placeholder={f.form.country === "IN" ? "98765 43210" : "Phone number"}
                  />
                </Field>

                <Field id={f.id("message")} label="Message" className="sm:col-span-2">
                  <textarea
                    {...f.bind("message")}
                    rows={3}
                    placeholder="Grade, packaging, destination port, timeline…"
                    className={`${inputCls()} min-h-[96px] resize-y`}
                  />
                </Field>
              </div>

              <div className="shrink-0 border-t border-line px-5 sm:px-8 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex flex-col gap-3">
                {error && <FormAlert>{error}</FormAlert>}
                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                  <Dialog.Close className={`${secondaryBtn} max-sm:hidden`}>Cancel</Dialog.Close>
                  <button
                    type="submit"
                    disabled={sending}
                    className={`${primaryBtn} sm:px-9 gap-2 disabled:opacity-75 disabled:cursor-wait`}
                  >
                    {sending && <LoaderCircle className="size-[18px] animate-spin motion-reduce:animate-none" aria-hidden />}
                    {sending ? "Sending…" : "Send enquiry"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
