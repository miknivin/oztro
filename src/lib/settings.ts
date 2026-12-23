import "server-only";
import { unstable_cache } from "next/cache";
import { MAX_QTY } from "@/data/checkout";
import { getDb } from "./db";

/* ── Shop settings, read from MongoDB ──────────────────────────
   One document in the `settings` collection, _id "site", edited on the admin
   panel's Settings page (shape: oztro-admin/src/models/Settings.ts). Pages
   use a copy cached under the "settings" tag: the admin calls /api/revalidate
   after a save, and the copy also refreshes every hour. If the database is
   down, pages keep the last copy. Taking a payment reads it fresh. */

export const SETTINGS_TAG = "settings";
const SETTINGS_ID = "site";
const REFRESH_SECONDS = 60 * 60;

export type ShopSettings = {
  /* In rupees. null shows "To be confirmed"; 0 shows "Free" */
  shippingFee: number | null;
  /* Most of one product per order; larger quantities go through a bulk enquiry */
  maxQty: number;
  /* Staff's switch for taking orders: customers pay online, there is no COD */
  onlinePayment: boolean;
};

type SettingsDoc = { _id: string; shippingFee?: unknown; maxQty?: unknown; onlinePayment?: { enabled?: unknown } };

/* Missing or unreadable values fall back to the safe side: fee not decided
   (never free by accident), payment off */
export function readSettings(doc: SettingsDoc | null): ShopSettings {
  const fee = doc?.shippingFee;
  const max = doc?.maxQty;
  return {
    shippingFee: typeof fee === "number" && Number.isFinite(fee) && fee >= 0 ? fee : null,
    maxQty: typeof max === "number" && Number.isInteger(max) && max >= 1 ? max : MAX_QTY,
    onlinePayment: doc?.onlinePayment?.enabled === true,
  };
}

/* Fresh from the database, for taking payment: never a cached copy */
export async function loadShopSettings() {
  const db = await getDb();
  return readSettings(await db.collection<SettingsDoc>("settings").findOne({ _id: SETTINGS_ID }));
}

/* Cached, for rendering pages */
export const getShopSettings = unstable_cache(loadShopSettings, ["shop-settings-v2"], {
  tags: [SETTINGS_TAG],
  revalidate: REFRESH_SECONDS,
});
