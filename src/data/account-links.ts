/* ── Sign-in links and timings ─────────────────────────────────
   Imports nothing: the sign-in pop-up's trigger (components/account/SignIn.tsx)
   is on every page, so what it pulls in reaches every page's first load.
   data/account.ts re-exports all of this. */

/* How long a sign-in lasts on one device */
export const SESSION_DAYS = 30;
/* How long a sign-in code works */
export const CODE_MINUTES = 10;

/* ── After signing in: back where they came from ──
   Only paths on this site, so ?next= can't send anyone to another website */
export function safeNext(v: string | null | undefined) {
  const s = typeof v === "string" ? v : "";
  const ok = s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") && !s.startsWith("/account/sign-in") && s.length <= 500;
  return ok ? s : "/account";
}

export const signInHref = (next: string) => `/account/sign-in?next=${encodeURIComponent(safeNext(next))}`;

/* ── "Signed in" hint for the browser ──
   Set and removed together with the real sign-in cookie (which the page's
   scripts can't read). It holds only "1" and proves nothing: the server always
   checks the real one. It lets static pages choose between opening the sign-in
   pop-up and going straight to My account or checkout. */
export const SIGNED_IN_HINT = "ozttro_signed_in";
