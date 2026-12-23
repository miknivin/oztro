/* ── Razorpay Checkout in the browser ──────────────────────────
   Razorpay's script is loaded on demand, when the customer heads for the Pay
   button, not on every page. The customer enters card, UPI or bank details in
   Razorpay's own window; this site never sees them. */

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

export type RazorpaySuccess = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

export type RazorpayFailure = { error?: { description?: string; reason?: string } };

type Options = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  image?: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string };
  handler: (response: RazorpaySuccess) => void;
  modal?: { ondismiss?: () => void; confirm_close?: boolean };
};

type Checkout = { open(): void; on(event: "payment.failed", cb: (response: RazorpayFailure) => void): void };

declare global {
  interface Window {
    Razorpay?: new (options: Options) => Checkout;
  }
}

let loading: Promise<void> | null = null;

export function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    const fail = () => {
      script.remove();
      loading = null;
      reject(new Error("Razorpay Checkout didn't load"));
    };
    script.onload = () => (window.Razorpay ? resolve() : fail());
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return loading;
}

/* Warm up early (pointer over, focus or touch on the Pay button); errors wait for the real attempt */
export const preloadRazorpay = () => void loadRazorpay().catch(() => {});

export function openRazorpay(options: Options, onFailure: (r: RazorpayFailure) => void) {
  const checkout = new window.Razorpay!(options);
  checkout.on("payment.failed", onFailure);
  checkout.open();
}
