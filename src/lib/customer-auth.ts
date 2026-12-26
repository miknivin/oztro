import "server-only";
import { randomInt, timingSafeEqual } from "node:crypto";
import { CODE_MINUTES } from "@/data/account";
import { emailError } from "./validation";
import { getDb } from "./db";
import { hmac } from "./customer-session";
import { signInUser } from "./customer-store";
import { sendMail } from "./mail";

/* ── Customer sign-in with a code sent by email ────────────────
   1. requestCode emails a 6-digit code, through Resend (mail.ts). Any email
      can sign in: the first sign-in makes the account.
   2. verifyCode: the right code, within CODE_MINUTES and 5 tries, signs in.
      A code works once.
   Rate limits (15-minute windows, in customerattempts):
   - codes: one a minute and 5 per email, 20 per IP;
   - wrong codes: 10 per email or 30 per IP lock sign-in for that key.
   Mirrors the admin's staff sign-in (oztro-admin/src/actions/auth.ts), on
   separate collections (oztro-admin/src/models/CustomerCode.ts and
   CustomerAttempt.ts): the website never touches staff sign-in. */

type CodeDoc = { email: string; codeHash: string; attempts: number; sentAt: Date; expiresAt: Date };
type AttemptDoc = { key: string; at: Date };

const WINDOW_MS = 15 * 60 * 1000;
const CODE_MS = CODE_MINUTES * 60 * 1000;
const RESEND_AFTER_MS = 60_000;
const MAX_CODE_ATTEMPTS = 5;
const MAX_SENDS_PER_EMAIL = 5;
const MAX_SENDS_PER_IP = 20;
const MAX_FAILS_PER_EMAIL = 10;
const MAX_FAILS_PER_IP = 30;

const codes = async () => (await getDb()).collection<CodeDoc>("customercodes");
const attempts = async () => (await getDb()).collection<AttemptDoc>("customerattempts");

const count = async (key: string) => (await attempts()).countDocuments({ key, at: { $gt: new Date(Date.now() - WINDOW_MS) } });
const note = async (...keys: string[]) => {
  const at = new Date();
  await (await attempts()).insertMany(keys.map((key) => ({ key, at })));
};

/* An HMAC, never the code: a leaked database doesn't reveal live codes */
const hashCode = (email: string, code: string) => hmac("code", `${email}:${code}`).toString("hex");

function sameHash(a: string, b: string) {
  const x = Buffer.from(a, "hex");
  const y = Buffer.from(b, "hex");
  return x.length === y.length && timingSafeEqual(x, y);
}

export const normalEmail = (v: unknown) => (typeof v === "string" ? v.trim().toLowerCase() : "");

function codeEmail(code: string) {
  const text = [
    "Your OZTTRO sign-in code is:",
    "",
    `    ${code}`,
    "",
    `It works once, for ${CODE_MINUTES} minutes.`,
    "",
    "If you didn't try to sign in at ozttro.in, you can ignore this email. No one can sign in without the code.",
  ].join("\n");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#0c2350;max-width:440px">
  <p style="font-size:15px;margin:0 0 12px">Your OZTTRO sign-in code is:</p>
  <p style="font-size:32px;font-weight:700;letter-spacing:8px;margin:0 0 16px">${code}</p>
  <p style="font-size:14px;color:#47536b;margin:0 0 8px">It works once, for ${CODE_MINUTES} minutes.</p>
  <p style="font-size:13px;color:#626e86;margin:0">If you didn't try to sign in at ozttro.in, you can ignore this email. No one can sign in without the code.</p>
</div>`;
  return { subject: `${code} is your OZTTRO sign-in code`, text, html };
}

type Fail = { ok: false; status: 400 | 429 | 502; error: string };

export async function requestCode(email: string, ip: string): Promise<{ ok: true; notice?: string } | Fail> {
  const invalid = emailError(email);
  if (invalid) return { ok: false, status: 400, error: invalid };

  const [byEmail, byIp, last] = await Promise.all([
    count(`send:email:${email}`),
    count(`send:ip:${ip}`),
    (await attempts()).findOne({ key: `send:email:${email}` }, { sort: { at: -1 }, projection: { at: 1 } }),
  ]);
  if (byEmail >= MAX_SENDS_PER_EMAIL || byIp >= MAX_SENDS_PER_IP) {
    return { ok: false, status: 429, error: "Too many codes asked for. Wait 15 minutes and try again." };
  }
  if (last && Date.now() - last.at.getTime() < RESEND_AFTER_MS) {
    return { ok: true, notice: "We sent a code less than a minute ago. Check your inbox and spam folder, or wait a minute before asking again." };
  }
  await note(`send:email:${email}`, `send:ip:${ip}`);

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const now = new Date();
  /* A new code replaces the last one */
  await (await codes()).updateOne(
    { email },
    { $set: { codeHash: hashCode(email, code), attempts: 0, sentAt: now, expiresAt: new Date(now.getTime() + CODE_MS) } },
    { upsert: true },
  );
  try {
    await sendMail({ to: email, ...codeEmail(code) });
  } catch (err) {
    console.error("Sign-in code email failed:", err);
    await (await codes()).deleteOne({ email });
    return { ok: false, status: 502, error: "We couldn't send the email just now. Try again in a minute." };
  }
  return { ok: true };
}

/* The right code signs in: returns the account id (made on the first sign-in) */
export async function verifyCode(email: string, rawCode: unknown, ip: string): Promise<{ ok: true; userId: string } | Fail> {
  const code = typeof rawCode === "string" ? rawCode.replace(/\s+/g, "") : "";
  if (!/^\d{6}$/.test(code)) return { ok: false, status: 400, error: "Enter the 6-digit code from the email." };
  if (emailError(email)) return { ok: false, status: 400, error: "Start again: enter your email to get a code." };

  const [failsByEmail, failsByIp] = await Promise.all([count(`email:${email}`), count(`ip:${ip}`)]);
  if (failsByEmail >= MAX_FAILS_PER_EMAIL || failsByIp >= MAX_FAILS_PER_IP) {
    return { ok: false, status: 429, error: "Too many wrong codes. Wait 15 minutes, then ask for a new code." };
  }

  /* Counting the try first means parallel guesses can't get past the limit */
  const entry = await (await codes()).findOneAndUpdate(
    { email, expiresAt: { $gt: new Date() }, attempts: { $lt: MAX_CODE_ATTEMPTS } },
    { $inc: { attempts: 1 } },
    { returnDocument: "after" },
  );

  /* One message for a wrong, expired or never-sent code, so it reveals nothing */
  if (!entry || !sameHash(entry.codeHash, hashCode(email, code))) {
    await note(`email:${email}`, `ip:${ip}`);
    if (entry && entry.attempts >= MAX_CODE_ATTEMPTS) await (await codes()).deleteOne({ _id: entry._id });
    return { ok: false, status: 400, error: "That code isn't right, or it has expired. Check the latest email, or ask for a new code." };
  }

  /* A code works once: only the request that deletes it signs in */
  const used = await (await codes()).deleteOne({ _id: entry._id, codeHash: entry.codeHash });
  if (used.deletedCount !== 1) return { ok: false, status: 400, error: "That code has already been used. Ask for a new one." };

  await (await attempts()).deleteMany({ key: `email:${email}` });
  return { ok: true, userId: await signInUser(email) };
}
