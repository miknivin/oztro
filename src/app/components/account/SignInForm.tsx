"use client";

import { useEffect, useId, useRef, useState, type ComponentType, type FormEvent, type ReactNode } from "react";
import { Mail } from "lucide-react";
import { primaryBtn } from "../section";
import { Field, FormAlert, Honeypot, emailError, honeypotValue, inputCls } from "../form";
import { postJson } from "../post-json";
import { CODE_MINUTES } from "../../../data/account-links";

/* ── Sign in with a code sent by email ─────────────────────────
   Used by the sign-in pop-up (SignInDialog) and the /account/sign-in page.
   1. Email → POST /api/account/code emails a 6-digit code.
   2. Code → POST /api/account/verify sets the sign-in cookie, then the browser
      loads `next` (My orders…), or `onSignedIn` runs (the checkout carries on
      paying). The first sign-in makes the account. */

const RESEND_AFTER_S = 60;

/* Typing keeps the first 6 digits; a paste takes the first 6-digit group ("123456" or "123 456") */
const codeDigits = (v: string) => v.replace(/\D/g, "").slice(0, 6);
/* No lookbehind: Safari before 16.4 can't read one, and the whole script would fail */
const codeIn = (text: string) => text.match(/(?:^|\D)(\d{3} ?\d{3})(?!\d)/)?.[1].replace(/\D/g, "") ?? null;

/* The sign-in's state. The pop-up holds it outside its contents (which Radix
   removes on close), so closing and reopening comes back to the same step. */
export function useSignInFlow(next: string, onSignedIn?: (email: string) => void) {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [emailErr, setEmailErr] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const codeInput = useRef<HTMLInputElement>(null);

  /* Count down to when a new code can be asked for */
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const sendCode = async (form: HTMLFormElement | null, to = email) => {
    const invalid = emailError(to);
    setEmailErr(invalid);
    if (invalid) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    const res = await postJson<{ ok: true; notice?: string }>("/api/account/code", {
      email: to.trim(),
      website: form ? honeypotValue(form) : "",
    });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    setNotice(res.data.notice ?? null);
    setCode("");
    setStep("code");
    setWait(RESEND_AFTER_S);
    /* After the code step has rendered */
    setTimeout(() => codeInput.current?.focus(), 0);
  };

  const onEmail = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!busy) void sendCode(e.currentTarget);
  };

  const onCode = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const digits = code.replace(/\D/g, "");
    if (digits.length !== 6) return setError("Enter the 6-digit code from the email.");
    setBusy(true);
    setError(null);
    const res = await postJson<{ ok: true }>("/api/account/verify", { email: email.trim(), code: digits });
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    if (onSignedIn) {
      /* Ready for another time; the caller carries on */
      setBusy(false);
      setStep("email");
      setCode("");
      setNotice(null);
      return onSignedIn(email.trim().toLowerCase());
    }
    /* A full load, so every page sees the new sign-in */
    window.location.assign(next);
  };

  /* Opened with an email: send its code, unless one is already waiting for it */
  const startWith = (value: string) => {
    const to = value.trim();
    if (step === "code" && email.trim().toLowerCase() === to.toLowerCase()) return;
    setEmail(to);
    setStep("email");
    setCode("");
    void sendCode(null, to);
  };

  const changeEmail = () => {
    setStep("email");
    setError(null);
    setNotice(null);
  };

  return {
    next, paying: !!onSignedIn, step, email, setEmail, code, setCode, emailErr, setEmailErr, error, notice, busy, wait,
    codeInput, sendCode, onEmail, onCode, changeEmail, startWith,
  };
}

export type SignInFlow = ReturnType<typeof useSignInFlow>;

type TextSlot = ComponentType<{ children?: ReactNode; className?: string }>;

export function SignInForm({
  flow, Title, Description, titleCls, autoFocusAttr = false,
}: {
  flow: SignInFlow;
  /* The heading and intro: an h1 and p on the page, the dialog's own title and description in the pop-up */
  Title: TextSlot;
  Description: TextSlot;
  titleCls: string;
  /* Marks the field to focus when the pop-up opens */
  autoFocusAttr?: boolean;
}) {
  const {
    paying, step, email, setEmail, code, setCode, emailErr, setEmailErr, error, notice, busy, wait, codeInput,
    sendCode, onEmail, onCode, changeEmail,
  } = flow;
  const uid = useId();
  const emailId = `${uid}email`;
  const codeId = `${uid}code`;
  const focusMark = autoFocusAttr ? { "data-autofocus": "" } : {};

  const icon = (
    <span className="bg-brand-soft text-brand rounded-full size-12 flex items-center justify-center">
      <Mail className="size-[22px]" strokeWidth={1.9} aria-hidden />
    </span>
  );

  if (step === "email")
    return (
      <form noValidate onSubmit={onEmail} className="relative">
        {icon}
        <Title className={titleCls}>{paying ? "Confirm your email" : "Continue with email"}</Title>
        <Description className="text-body text-[16px] leading-[1.7] mt-3">
          Enter your email and we&apos;ll send you a 6-digit code.
        </Description>
        <Honeypot />
        <Field id={emailId} label="Email address" required error={emailErr} className="mt-6">
          <input
            id={emailId}
            {...focusMark}
            type="email"
            inputMode="email"
            autoComplete="email"
            aria-required
            aria-invalid={emailErr ? true : undefined}
            aria-describedby={emailErr ? `${emailId}-error` : undefined}
            placeholder="name@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailErr) setEmailErr(emailError(e.target.value));
            }}
            className={inputCls(!!emailErr)}
          />
        </Field>
        {error && (
          <div className="mt-5">
            <FormAlert>{error}</FormAlert>
          </div>
        )}
        <button type="submit" disabled={busy} aria-busy={busy || undefined} className={`${primaryBtn} w-full h-12 mt-6 disabled:opacity-60`}>
          {busy ? "Sending…" : "Send code"}
        </button>
      </form>
    );

  return (
    <form noValidate onSubmit={onCode}>
      {icon}
      <Title className={titleCls}>Enter your code</Title>
      <Description className="text-body text-[16px] leading-[1.7] mt-3">
        Check your email: we sent a 6-digit code to{" "}
        <strong className="text-ink font-semibold [overflow-wrap:anywhere]">{email.trim()}</strong>. It works for {CODE_MINUTES} minutes.
      </Description>
      {notice && <p className="mt-4 bg-brand-soft text-ink rounded-[12px] px-4 py-3 text-[14px] leading-5">{notice}</p>}
      <Field id={codeId} label="Sign-in code" required className="mt-6">
        <input
          ref={codeInput}
          id={codeId}
          {...focusMark}
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-required
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(codeDigits(e.target.value))}
          /* Pasted text can carry more than the code (spaces, the email's words): take the code out of it */
          onPaste={(e) => {
            const found = codeIn(e.clipboardData.getData("text"));
            if (!found) return;
            e.preventDefault();
            setCode(found);
          }}
          className={`${inputCls(!!error)} text-[22px] tracking-[0.3em] tabular-nums placeholder:tracking-[0.3em]`}
        />
      </Field>
      {error && (
        <div className="mt-5">
          <FormAlert>{error}</FormAlert>
        </div>
      )}
      <button type="submit" disabled={busy} aria-busy={busy || undefined} className={`${primaryBtn} w-full h-12 mt-6 disabled:opacity-60`}>
        {busy ? "Checking…" : paying ? "Continue to payment" : "Continue"}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mt-5 text-[14px] leading-5">
        <button
          type="button"
          disabled={busy || wait > 0}
          onClick={() => void sendCode(null)}
          className="text-[14px] leading-5 font-semibold text-brand hover:underline cursor-pointer disabled:text-subtle disabled:no-underline disabled:cursor-default"
        >
          {wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={changeEmail}
          className="text-[14px] leading-5 font-semibold text-brand hover:underline cursor-pointer"
        >
          Use a different email
        </button>
      </div>
    </form>
  );
}
