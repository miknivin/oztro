import { useEffect, useMemo, useRef, useState, type ChangeEvent, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { ChevronDown, CircleAlert, CircleCheck } from "lucide-react";
import type { ComboOption } from "./Combobox";
import { countries } from "../../data/countries";

/* ── Shared form building blocks ───────────────────────────────
   One look and one set of rules for the checkout, bulk enquiry and
   contact forms. Required fields carry a red asterisk; screen readers
   get the same through aria-required on the control. */

/* ── Styles ── */
export const control = (invalid: boolean) =>
  [
    "w-full rounded-[12px] border text-ink text-[16px] leading-6 outline-none transition-[border-color,box-shadow,background-color]",
    invalid
      ? "bg-white border-danger focus:ring-4 focus:ring-danger/10 focus-within:ring-4 focus-within:ring-danger/10"
      : "bg-mist border-line hover:border-[#c8d5ea] focus:bg-white focus:border-brand focus:ring-4 focus:ring-brand/10 focus-within:bg-white focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10 data-[state=open]:bg-white data-[state=open]:border-brand data-[state=open]:ring-4 data-[state=open]:ring-brand/10",
  ].join(" ");

export const inputCls = (invalid = false) => `${control(invalid)} px-4 py-3 placeholder-subtle`;

/* ── Label + control + error ── */
export function Field({
  id, label, required, optional, error, className = "", children,
}: { id: string; label: string; required?: boolean; optional?: boolean; error?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`flex flex-col gap-2 min-w-0 ${className}`}>
      <label id={`${id}-label`} htmlFor={id} className="font-semibold text-ink text-[14px] leading-5">
        {label}
        {required && (
          <span className="text-danger ml-0.5" aria-hidden>
            *
          </span>
        )}
        {optional && <span className="ml-1 font-normal text-subtle">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-danger text-[13px] leading-5 font-medium">
          <CircleAlert className="size-4 shrink-0 mt-0.5" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

/* ── Phone number with the country's calling code in front ── */
export function PhoneInput({
  dial, invalid, ...props
}: { dial: string; invalid: boolean; id: string } & InputHTMLAttributes<HTMLInputElement>) {
  const dialId = `${props.id}-dial`;
  return (
    <div className={`${control(invalid)} flex items-stretch`}>
      <span
        id={dialId}
        className="flex items-center pl-4 pr-3 border-r border-line text-ink font-semibold tabular-nums select-none"
      >
        +{dial}
      </span>
      <input
        {...props}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        aria-describedby={[dialId, props["aria-describedby"]].filter(Boolean).join(" ")}
        className="flex-1 min-w-0 bg-transparent px-3 py-3 outline-none placeholder-subtle"
      />
    </div>
  );
}

/* ── Native select styled like the inputs ── */
export function Select({
  invalid = false, className = "", children, ...props
}: { invalid?: boolean } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={`relative ${className}`}>
      <select {...props} className={`${inputCls(invalid)} appearance-none pr-11 cursor-pointer`}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 size-[18px] text-subtle" aria-hidden />
    </div>
  );
}

/* ── Countries for the searchable select ── */
export const countryOptions: ComboOption[] = countries.map((c) => ({
  value: c.code,
  label: c.name,
  hint: `+${c.dial}`,
  keywords: [c.code, ...(c.keywords ?? [])],
}));

/* ── Rules (shared with the API routes) ── */
export { digits, emailError, formatPhone, indianMobile, phoneError } from "../../lib/validation";

/* ── Submission feedback ── */
export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="flex items-start gap-2.5 bg-danger/[0.06] border border-danger/20 text-danger rounded-[12px] px-4 py-3 text-[14px] leading-5 font-medium">
      <CircleAlert className="size-[18px] shrink-0 mt-px" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

export function SentPanel({
  title, text, reference, headingLevel = "h2", children,
}: { title: string; text: string; reference?: string; headingLevel?: "h2" | "h3"; children?: ReactNode }) {
  const Heading = headingLevel;
  const heading = useRef<HTMLHeadingElement>(null);
  /* Move focus to the confirmation so screen readers announce it */
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div>
      <span className="bg-live-soft text-live rounded-full size-14 flex items-center justify-center">
        <CircleCheck className="size-7" strokeWidth={1.9} aria-hidden />
      </span>
      <Heading
        ref={heading}
        tabIndex={-1}
        className="font-bold text-ink text-[24px] md:text-[28px] tracking-[-0.025em] leading-[1.2] mt-5 outline-none"
      >
        {title}
      </Heading>
      <p className="text-body text-[16px] leading-[1.7] mt-3 max-w-[520px]">{text}</p>
      {reference && (
        <div className="flex items-center justify-between gap-4 bg-mist rounded-[14px] px-5 py-4 mt-6">
          <span className="text-body text-[15px]">Reference</span>
          <span className="font-bold text-ink text-[17px] tracking-[0.02em] tabular-nums">{reference}</span>
        </div>
      )}
      {children}
    </div>
  );
}

/* Spam trap: hidden from people, filled in by bots; the API drops anything that has it */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] top-0 size-px overflow-hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

export const honeypotValue = (form: HTMLFormElement) => String(new FormData(form).get("website") ?? "");

/* ── Form state ──
   Errors show after the first submit, or as soon as a filled-in field is
   left, so people aren't told off for fields they haven't reached yet. */
export type Errors<F> = Partial<Record<keyof F, string>>;

export function useForm<F extends Record<string, string>>(
  initial: F,
  validate: (f: F) => Errors<F>,
  order: (keyof F & string)[],
  prefix: string,
) {
  type K = keyof F & string;
  const [form, setForm] = useState<F>(initial);
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<ReadonlySet<K>>(new Set());
  // validate is a module-level function, so the form is the only input
  const errors = useMemo(() => validate(form), [form]); // eslint-disable-line react-hooks/exhaustive-deps

  const id = (k: K) => `${prefix}-${k}`;
  const errorFor = (k: K) => (submitted || (touched.has(k) && form[k].trim() !== "") ? errors[k] : undefined);
  const set = (k: K, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const bind = (k: K) => {
    const error = errorFor(k);
    return {
      id: id(k),
      name: k,
      value: form[k],
      onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value),
      onBlur: () => setTouched((t) => new Set(t).add(k)),
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id(k)}-error` : undefined,
    };
  };

  /* For submit: true when valid; otherwise shows every error and moves focus to the first */
  const check = () => {
    setSubmitted(true);
    const first = order.find((k) => errors[k]);
    if (!first) return true;
    const el = document.getElementById(id(first));
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "center" });
    return false;
  };

  const reset = () => {
    setForm(initial);
    setSubmitted(false);
    setTouched(new Set());
  };

  return { form, setForm, set, id, bind, errorFor, check, reset };
}
