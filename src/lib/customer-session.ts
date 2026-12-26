import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { ObjectId } from "mongodb";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { SESSION_DAYS, SIGNED_IN_HINT, signInHref, type CustomerProfile, type SavedAddress } from "@/data/account";
import { usersCollection } from "./customer-store";

/* ── Signed-in customers ───────────────────────────────────────
   A customer who entered the right sign-in code gets a cookie holding their
   account id (the admin's User record), signed with CUSTOMER_SESSION_SECRET
   (at least 32 random characters). It lasts SESSION_DAYS on that device.
   Every page that needs it looks the account up again, so a deleted account
   is signed out straight away. Changing the secret signs everybody out. */

export const CUSTOMER_COOKIE = "ozttro_account";
const MAX_AGE = SESSION_DAYS * 24 * 60 * 60;

const secret = () => process.env.CUSTOMER_SESSION_SECRET?.trim() ?? "";
export const accountsConfigured = () => secret().length >= 32;

/* Keyed by purpose, so a session signature can never pass as a code hash */
export const hmac = (purpose: string, data: string) => createHmac("sha256", secret()).update(`${purpose}:${data}`).digest();

export function signToken(userId: string, now = Date.now()) {
  const iat = Math.floor(now / 1000);
  const body = Buffer.from(JSON.stringify({ sub: userId, iat, exp: iat + MAX_AGE })).toString("base64url");
  return `${body}.${hmac("session", body).toString("base64url")}`;
}

/* The account id, or null for a missing, expired, tampered or unsigned token */
export function verifyToken(token: string | undefined, now = Date.now()): string | null {
  if (!token || !accountsConfigured()) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  /* Compared as text, so only the one exact spelling passes (base64url's last
     character has spare bits that would otherwise allow a few) */
  const want = Buffer.from(hmac("session", body).toString("base64url"));
  const got = Buffer.from(sig);
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as { sub?: unknown; exp?: unknown };
    if (typeof p.sub !== "string" || !ObjectId.isValid(p.sub) || typeof p.exp !== "number" || p.exp * 1000 <= now) return null;
    return p.sub;
  } catch {
    return null;
  }
}

/* For route handlers. Alongside the sign-in cookie goes the browser's
   "signed in" hint (SIGNED_IN_HINT in data/account.ts), with the same lifetime. */
export async function startSession(userId: string) {
  const jar = await cookies();
  const base = { secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE } as const;
  jar.set(CUSTOMER_COOKIE, signToken(userId), { ...base, httpOnly: true });
  jar.set(SIGNED_IN_HINT, "1", base);
}

export async function endSession() {
  const jar = await cookies();
  jar.delete(CUSTOMER_COOKIE);
  jar.delete(SIGNED_IN_HINT);
}

export type Customer = CustomerProfile & { id: string };

/* The signed-in customer, or null. Cached per request, so the layout and the page share one lookup. */
export const currentCustomer = cache(async (): Promise<Customer | null> => {
  const id = verifyToken((await cookies()).get(CUSTOMER_COOKIE)?.value);
  if (!id) return null;
  const u = await (await usersCollection()).findOne({ _id: new ObjectId(id) });
  if (!u) return null;
  const a: Partial<SavedAddress> = u.address ?? {};
  return {
    id: String(u._id),
    email: u.email,
    name: u.name ?? "",
    phone: u.phone ?? "",
    company: u.company ?? "",
    gstin: u.gstin ?? "",
    address: {
      address1: a.address1 ?? "", address2: a.address2 ?? "", city: a.city ?? "", state: a.state ?? "",
      postalCode: a.postalCode ?? "", country: a.country ?? "", countryCode: a.countryCode ?? "",
    },
  };
});

/* For pages: anyone not signed in goes to sign in, then comes back to `here` */
export async function requireCustomer(here: string): Promise<Customer> {
  const customer = await currentCustomer();
  if (!customer) redirect(signInHref(here));
  return customer;
}
