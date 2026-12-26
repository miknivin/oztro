"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { CircleCheck, UserRound } from "lucide-react";
import { AddressFields } from "../AddressFields";
import { primaryBtn } from "../section";
import { Field, FormAlert, PhoneInput, inputCls, useForm } from "../form";
import { postJson } from "../post-json";
import { useSignIn } from "./SignIn";
import { getCountry } from "../../../data/countries";
import { detailsErrors, detailsFields, profileForm, signInHref, type CustomerProfile } from "../../../data/account";

/* ── My details: what the checkout starts with next time ──
   Orders already placed keep the address they were placed with. */

function Box({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="bg-white border border-line rounded-[20px] p-5 sm:p-7 md:p-8">
      <h2 className="font-bold text-ink text-[19px] md:text-[21px] tracking-[-0.02em] leading-7">{title}</h2>
      {intro && <p className="text-[14px] leading-5 text-subtle mt-1">{intro}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function DetailsForm({ profile }: { profile: CustomerProfile }) {
  const f = useForm(profileForm(profile), detailsErrors, detailsFields, "md");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const openSignIn = useSignIn();
  const { form, bind, errorFor: err } = f;
  const country = getCountry(form.country);
  const india = form.country === "IN";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setSaved(false);
    if (!f.check()) return;
    setBusy(true);
    const res = await postJson<{ ok: true }>("/api/account/details", { details: form });
    setBusy(false);
    if (!res.ok) {
      /* Signed out meanwhile: sign in again (the page reloads with the saved details) */
      if (res.status === 401) return openSignIn ? openSignIn("/account/details") : window.location.assign(signInHref("/account/details"));
      return setError(res.error);
    }
    setSaved(true);
  };

  return (
    <form noValidate onSubmit={submit} className="max-w-[760px]">
      <fieldset disabled={busy} className="flex flex-col gap-6 min-w-0">
        <Box title="Contact">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
            <div className="flex flex-col gap-2 min-w-0">
              <p className="font-semibold text-ink text-[14px] leading-5">Email address</p>
              <p className={`${inputCls()} flex items-center gap-2.5 text-body`}>
                <UserRound className="size-[18px] shrink-0 text-subtle" aria-hidden />
                <span className="truncate">{profile.email}</span>
              </p>
              <p className="text-[13px] leading-5 text-subtle">You sign in with this email, so it can&apos;t be changed here.</p>
            </div>
            <Field id="md-phone" label="Phone number" required error={err("phone")}>
              <PhoneInput
                {...bind("phone")}
                dial={country?.dial ?? "91"}
                invalid={!!err("phone")}
                aria-required
                placeholder={india ? "98765 43210" : "Phone number"}
              />
            </Field>
          </div>
        </Box>

        <Box title="Delivery address" intro="Checkout fills this in for you. Orders already placed keep the address they were placed with.">
          <div className="grid grid-cols-1 sm:grid-cols-6 gap-x-4 gap-y-5">
            <AddressFields f={f} />
          </div>
        </Box>
      </fieldset>

      <div className="flex flex-col gap-4 mt-6">
        {error && <FormAlert>{error}</FormAlert>}
        {saved && (
          <p role="status" className="flex items-start gap-2.5 bg-live-soft text-live rounded-[12px] px-4 py-3 text-[14px] leading-5 font-semibold">
            <CircleCheck className="size-[18px] shrink-0 mt-px" aria-hidden />
            Your details are saved.
          </p>
        )}
        <button type="submit" disabled={busy} aria-busy={busy || undefined} className={`${primaryBtn} h-12 sm:self-start disabled:opacity-60`}>
          {busy ? "Saving…" : "Save details"}
        </button>
      </div>
    </form>
  );
}
