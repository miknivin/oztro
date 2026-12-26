"use client";

import { Combobox } from "./Combobox";
import { Field, countryOptions, inputCls, type useForm } from "./form";
import { regions } from "../../data/countries";

/* ── Country, name, company and delivery address ───────────────
   Shared by the checkout and My details, so both ask the same way and
   follow the same rules (checkoutErrors). */

type AddressKey = "country" | "name" | "company" | "gstin" | "address1" | "address2" | "city" | "state" | "postalCode";
type FormApi<F extends Record<string, string>> = ReturnType<typeof useForm<F>>;

export function AddressFields<F extends Record<AddressKey, string> & Record<string, string>>({ f }: { f: FormApi<F> }) {
  const { form, bind, errorFor: err, id } = f;
  const india = form.country === "IN";
  const region = regions[form.country];

  const changeCountry = (code: string) => {
    f.setForm((v) => (v.country === code ? v : { ...v, country: code, state: "" }));
  };

  return (
    <>
      <Field id={id("country")} label="Country / Region" required error={err("country")} className="sm:col-span-6">
        <Combobox
          id={id("country")}
          labelId={`${id("country")}-label`}
          value={form.country}
          onChange={changeCountry}
          options={countryOptions}
          placeholder="Select country"
          searchPlaceholder="Search countries"
          emptyText="No country found"
          invalid={!!err("country")}
          describedBy={err("country") ? `${id("country")}-error` : undefined}
          className={inputCls(!!err("country"))}
        />
      </Field>

      <Field id={id("name")} label="Full name" required error={err("name")} className="sm:col-span-6">
        <input {...bind("name")} autoComplete="name" aria-required className={inputCls(!!err("name"))} />
      </Field>

      <Field id={id("company")} label="Company" optional className={india ? "sm:col-span-3" : "sm:col-span-6"}>
        <input {...bind("company")} autoComplete="organization" className={inputCls()} />
      </Field>
      {india && (
        <Field id={id("gstin")} label="GSTIN" optional error={err("gstin")} className="sm:col-span-3">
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

      <Field id={id("address1")} label="Address" required error={err("address1")} className="sm:col-span-6">
        <input
          {...bind("address1")}
          autoComplete="address-line1"
          aria-required
          placeholder="Flat / house no., building, street"
          className={inputCls(!!err("address1"))}
        />
      </Field>
      <Field id={id("address2")} label="Area, landmark" className="sm:col-span-6">
        <input
          {...bind("address2")}
          autoComplete="address-line2"
          placeholder="Locality, area or nearby landmark"
          className={inputCls()}
        />
      </Field>

      <Field id={id("city")} label="City" required error={err("city")} className="sm:col-span-2">
        <input {...bind("city")} autoComplete="address-level2" aria-required className={inputCls(!!err("city"))} />
      </Field>

      {region ? (
        <Field id={id("state")} label={region.label} required error={err("state")} className="sm:col-span-2">
          <Combobox
            id={id("state")}
            labelId={`${id("state")}-label`}
            value={form.state}
            onChange={(v) => f.set("state", v)}
            options={region.options.map((o) => ({ value: o, label: o }))}
            placeholder="Select"
            searchPlaceholder={`Search ${region.label.toLowerCase()}s`}
            emptyText={`No ${region.label.toLowerCase()} found`}
            invalid={!!err("state")}
            describedBy={err("state") ? `${id("state")}-error` : undefined}
            className={inputCls(!!err("state"))}
          />
        </Field>
      ) : (
        <Field id={id("state")} label="State / Province" className="sm:col-span-2">
          <input {...bind("state")} autoComplete="address-level1" className={inputCls()} />
        </Field>
      )}

      <Field
        id={id("postalCode")}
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
    </>
  );
}
