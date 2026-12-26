import "server-only";
import { ObjectId } from "mongodb";
import type { OrderCustomer, Totals } from "@/data/checkout";
import { ORDER_STEPS, type OrderStatus, type OrderStep, type PaymentStatus, type SavedAddress } from "@/data/account";
import { getDb } from "./db";
import type { OrderDoc } from "./order-store";

/* ── Customer accounts and their orders ────────────────────────
   A customer's account is the admin's User record (oztro-admin/src/models/
   User.ts): one per email, made at the first sign-in. Its details change
   only while that customer is signed in: at checkout (order-store.ts) or
   under My details. */

export type UserDoc = {
  _id: ObjectId;
  email: string;
  name: string;
  phone: string;
  company: string;
  gstin: string;
  address: SavedAddress;
  lastCheckoutAt: Date | null;
  lastSignInAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  __v: number;
};

export const usersCollection = async () => (await getDb()).collection<UserDoc>("users");
const ordersCollection = async () => (await getDb()).collection<OrderDoc>("orders");
const isDuplicateKey = (err: unknown) => (err as { code?: number })?.code === 11000;

const emptyAddress: SavedAddress = { address1: "", address2: "", city: "", state: "", postalCode: "", country: "", countryCode: "" };

/* The account for a verified email: found, or made on the first sign-in */
export async function signInUser(email: string): Promise<string> {
  const users = await usersCollection();
  for (let attempt = 0; ; attempt++) {
    const now = new Date();
    try {
      const user = await users.findOneAndUpdate(
        { email },
        {
          $set: { lastSignInAt: now, updatedAt: now },
          $setOnInsert: {
            email, name: "", phone: "", company: "", gstin: "", address: emptyAddress, lastCheckoutAt: null, createdAt: now, __v: 0,
          },
        },
        { upsert: true, returnDocument: "after", projection: { _id: 1 } },
      );
      if (!user) throw new Error("The account wasn't saved");
      return String(user._id);
    } catch (err) {
      /* Two first sign-ins at once: the other one made the account, so this finds it */
      if (attempt === 0 && isDuplicateKey(err)) continue;
      throw err;
    }
  }
}

type Details = { name: string; phone: string; company: string; gstin: string; address: SavedAddress };

/* My details. false if the account no longer exists. */
export async function saveDetails(userId: string, d: Details) {
  const res = await (await usersCollection()).updateOne({ _id: new ObjectId(userId) }, { $set: { ...d, updatedAt: new Date() } });
  return res.matchedCount === 1;
}

/* A customer's orders: linked to their account, or placed with their email
   (which they proved is theirs by signing in) */
const ownedBy = (c: { id: string; email: string }) => ({
  $or: [{ userId: new ObjectId(c.id) }, { "customer.email": c.email }],
});

export type OrderSummary = {
  reference: string;
  status: OrderStatus;
  placedAt: Date;
  items: { name: string; qty: number }[];
  total: number | null;
  paymentStatus: PaymentStatus;
};

/* Newest first. Unpaid checkouts aren't orders, so they're left out. */
export async function customerOrders(c: { id: string; email: string }): Promise<OrderSummary[]> {
  const orders = await (await ordersCollection())
    .find(
      { ...ownedBy(c), status: { $ne: "awaiting_payment" } },
      { projection: { reference: 1, status: 1, placedAt: 1, items: 1, totals: 1, "payment.status": 1 }, sort: { placedAt: -1 }, limit: 100 },
    )
    .toArray();
  return orders.map((o) => ({
    reference: o.reference,
    status: o.status,
    placedAt: o.placedAt,
    items: o.items.map((i) => ({ name: i.name, qty: i.qty })),
    total: o.totals.total,
    paymentStatus: o.payment.status,
  }));
}

export type CustomerOrder = {
  reference: string;
  status: OrderStatus;
  placedAt: Date;
  items: { name: string; netWeight: string; qty: number; unitPrice: number | null; lineTotal: number | null }[];
  totals: Totals;
  payment: { status: PaymentStatus; paymentId: string };
  customer: OrderCustomer;
  shipment: { carrier: string; trackingNumber: string; shippedAt: Date | null };
  /* When the order last reached each step. Staff's notes and the payment log stay in the admin. */
  reached: Partial<Record<OrderStep | "cancelled", Date>>;
};

export async function customerOrder(c: { id: string; email: string }, reference: string): Promise<CustomerOrder | null> {
  const o = await (await ordersCollection()).findOne(
    { reference, ...ownedBy(c) },
    { projection: { idempotencyKey: 0, "payment.razorpayOrderId": 0, source: 0 } },
  );
  if (!o) return null;

  const reached: CustomerOrder["reached"] = {};
  if (o.status !== "awaiting_payment") reached.placed = o.placedAt;
  for (const a of o.activity ?? []) {
    const to = a.to as OrderStep | "cancelled" | undefined;
    if (a.kind === "status" && to && to !== "placed" && ([...ORDER_STEPS, "cancelled"] as string[]).includes(to)) reached[to] = a.at;
  }
  if (!reached.shipped && o.shipment?.shippedAt) reached.shipped = o.shipment.shippedAt;

  return {
    reference: o.reference,
    status: o.status,
    placedAt: o.placedAt,
    items: o.items.map((i) => ({ name: i.name, netWeight: i.netWeight, qty: i.qty, unitPrice: i.unitPrice, lineTotal: i.lineTotal })),
    totals: o.totals,
    payment: { status: o.payment.status, paymentId: o.payment.razorpayPaymentId },
    customer: o.customer,
    shipment: { carrier: o.shipment?.carrier ?? "", trackingNumber: o.shipment?.trackingNumber ?? "", shippedAt: o.shipment?.shippedAt ?? null },
    reached,
  };
}
