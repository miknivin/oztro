import "server-only";

/* ── Outgoing email, through Resend's API (resend.com) ─────────
   The website never uses the company mail server; the admin panel does.
   RESEND_API_KEY      an API key with sending access
   RESEND_FROM_EMAIL   the "From" address, on a domain verified in Resend,
                       e.g. orders@auth.ozttro.in
   RESEND_FROM_NAME    optional "From" name; defaults to "OZTTRO Website"
   RESEND_API_URL      tests only: a stand-in for https://api.resend.com */

const env = (k: string) => process.env[k]?.trim() || "";
const api = () => (env("RESEND_API_URL") || "https://api.resend.com").replace(/\/+$/, "");

export const mailConfigured = () => !!(env("RESEND_API_KEY") && env("RESEND_FROM_EMAIL"));
export const MAIL_SETUP = "RESEND_API_KEY and RESEND_FROM_EMAIL must be set to send email.";

type Mail = {
  to: string; // one address, or several separated by commas
  subject: string;
  text: string;
  html: string;
  /* Resend sends an email with a given key only once in 24 hours */
  idempotencyKey?: string;
};

export async function sendMail({ to, subject, text, html, idempotencyKey }: Mail) {
  if (!mailConfigured()) throw new Error(MAIL_SETUP);
  const recipients = to.split(",").map((a) => a.trim()).filter(Boolean);
  if (!recipients.length) throw new Error("No email address to send to.");
  /* A display name with quotes or angle brackets would break the header */
  const name = (env("RESEND_FROM_NAME") || "OZTTRO Website").replace(/["<>\r\n]/g, "");

  const res = await fetch(`${api()}/emails`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env("RESEND_API_KEY")}`,
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify({ from: `"${name}" <${env("RESEND_FROM_EMAIL")}>`, to: recipients, subject, text, html }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    /* Resend's error replies are { statusCode, name, message }, never the key */
    const err = (await res.json().catch(() => null)) as { name?: string; message?: string } | null;
    throw new Error(`Resend refused the email (${res.status}${err?.name ? ` ${err.name}` : ""}): ${err?.message ?? res.statusText}`);
  }
}
