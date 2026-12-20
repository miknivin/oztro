/* ── Validation rules shared by the forms (browser) and the API routes (server) ── */

export const digits = (v: string) => v.replace(/\D/g, "");

export function emailError(v: string) {
  if (!v.trim()) return "Enter your email address";
  if (v.trim().length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())) return "Enter a valid email, like name@example.com";
}

/* Indian mobile: accepts 98765 43210, 098765 43210 and +91 98765 43210 */
export function indianMobile(v: string) {
  let d = digits(v);
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export function phoneError(countryCode: string, v: string) {
  if (!v.trim()) return "Enter your phone number";
  if (countryCode === "IN") return indianMobile(v) ? undefined : "Enter a 10-digit mobile number";
  if (!/^\d{6,15}$/.test(digits(v))) return "Enter a valid phone number";
}

/* Phone in international format, e.g. +91 98765 43210 */
export function formatPhone(countryCode: string, dial: string, v: string) {
  if (countryCode === "IN") {
    const d = indianMobile(v)!;
    return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
  }
  const raw = v.trim();
  if (raw.startsWith("+")) return `+${digits(raw)}`;
  return `+${dial} ${digits(raw).replace(/^0+/, "")}`;
}
