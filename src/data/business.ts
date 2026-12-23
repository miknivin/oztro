/* ── Business details and policy commitments ───────────────────
   The single source for the legal name, address and contact details shown
   on the Contact page, the footer and every policy page, and for the
   numbers the policies promise. Razorpay checks that these match the KYC
   details of the account, so keep them exact.

   Address, legal name and FSSAI number are taken from the product pack. */

import { INBOX_EMAIL } from "./inbox";

export const business = {
  /* As registered (GST / FSSAI / Razorpay KYC) */
  legalName: "OZTTRO EXPORT",
  brand: "OZTTRO",
  address: {
    line1: "21/3291 F, Ozttro Export Building",
    line2: "Perumbavoor Cattle Market Road",
    city: "Perumbavoor",
    district: "Ernakulam",
    state: "Kerala",
    postalCode: "683542",
    country: "India",
  },
  email: INBOX_EMAIL,
  /* Customer-care number in international format, e.g. "+91 98765 43210".
     Required by Razorpay and the Consumer Protection (E-Commerce) Rules.
     While null, phone and WhatsApp details are left off the site. */
  phone: null as string | null,
  /* WhatsApp number, if customers can message the business there */
  whatsapp: null as string | null,
  workingDays: "Monday to Saturday",
  workingHours: "9:00 am to 6:00 pm IST",
  fssai: "11326999000407",
  /* Named person required by the E-Commerce Rules and the IT Rules.
     While null, the policies refer to the role only. */
  grievanceOfficer: { name: null as string | null },
  /* Courts for disputes: where the business is registered */
  jurisdiction: "Ernakulam, Kerala",
  mapsUrl:
    "https://www.google.com/maps/place/10%C2%B006'42.3%22N+76%C2%B028'35.8%22E/@10.1117487,76.474022,17z/data=!3m1!4b1!4m4!3m3!8m2!3d10.1117487!4d76.4765969!18m1!1e1?entry=ttu&g_ep=EgoyMDI2MDYxMC4wIKXMDSoASAFQAw%3D%3D",
};

const a = business.address;
export const addressLines = [a.line1, a.line2, `${a.city}, ${a.district}`, `${a.state} ${a.postalCode}, ${a.country}`];
export const addressText = addressLines.join(", ");
export const hoursText = `${business.workingDays}, ${business.workingHours}`;

/* tel: and wa.me links need digits only */
export const telHref = (n: string) => `tel:+${n.replace(/\D/g, "")}`;
export const whatsappHref = (n: string) => `https://wa.me/${n.replace(/\D/g, "")}`;

/* What the policies promise. Change a number here and every page follows. */
export const policy = {
  /* Shown as "Last updated" on every policy page */
  updated: "2026-12-22",
  /* Usual retail delivery time, counted from order confirmation */
  deliveryDays: { min: 4, max: 10 },
  /* Damaged, wrong or missing items must be reported within this time of delivery */
  reportProblemHours: 48,
  /* Quality problems (moisture, mould, insects, off smell) within this time of delivery */
  qualityClaimDays: 7,
  /* We answer every return, refund or cancellation request within this time */
  reviewBusinessDays: 2,
  /* After approval, a refund is started within this time */
  refundStartBusinessDays: 2,
  /* How long banks usually take to show an online refund */
  refundCreditBusinessDays: "5–7",
  /* Complaints to the Grievance Officer */
  grievanceAckHours: 48,
};

export const deliveryWindow = `${policy.deliveryDays.min}–${policy.deliveryDays.max} days`;

/* Linked from the footer, the checkout and every policy page */
export const policyLinks = [
  { href: "/shipping-policy", label: "Shipping & Delivery" },
  { href: "/refund-policy", label: "Cancellation & Refunds" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy-policy", label: "Privacy Policy" },
];
