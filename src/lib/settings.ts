import "server-only";
import { unstable_cache } from "next/cache";
import { getDb } from "./db";

/* ── Shop settings, read from MongoDB ──────────────────────────
   One document in the `settings` collection, _id "site", edited on the admin
   panel's Settings page (shape: oztro-admin/src/models/Settings.ts). Cached
   under the "settings" tag: the admin calls /api/revalidate after a save, and
   the copy also refreshes every hour. If the database is down, pages keep
   the last copy. */

export const SETTINGS_TAG = "settings";
const SETTINGS_ID = "site";
const REFRESH_SECONDS = 60 * 60;

export type ShopSettings = {
  /* In rupees. null shows "To be confirmed"; 0 shows "Free" */
  shippingFee: number | null;
};

export const getShopSettings = unstable_cache(
  async (): Promise<ShopSettings> => {
    const db = await getDb();
    const doc = await db.collection<{ _id: string; shippingFee?: unknown }>("settings").findOne({ _id: SETTINGS_ID });
    const fee = doc?.shippingFee;
    /* Missing or unreadable means not decided yet, never free by accident */
    return { shippingFee: typeof fee === "number" && Number.isFinite(fee) && fee >= 0 ? fee : null };
  },
  ["shop-settings"],
  { tags: [SETTINGS_TAG], revalidate: REFRESH_SECONDS },
);
