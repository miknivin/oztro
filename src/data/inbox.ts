/* ── Email route for checkout orders ───────────────────────────
   Enquiries go to the admin panel (see enquiries.ts). Checkout orders still
   go to this inbox as a pre-filled email until the admin panel takes orders;
   then replace `orderMailto(order)` in CheckoutPage with a POST of the Order. */

export const INBOX_EMAIL = "ozttroexport@gmail.com";

/* Reference like OZT-261219-K7QP. Leaves out 0/O and 1/I so it reads cleanly over the phone */
export function makeRef(prefix: string, date = new Date()) {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  const code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  const ymd = [date.getFullYear() % 100, date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("");
  return `${prefix}-${ymd}-${code}`;
}

export function mailtoHref(subject: string, body: string) {
  return `mailto:${INBOX_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/* Text for "Copy details", so the customer can paste it into any mail app */
export function copyableEmail(subject: string, body: string) {
  return `To: ${INBOX_EMAIL}\r\nSubject: ${subject}\r\n\r\n${body}`;
}
