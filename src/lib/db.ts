import "server-only";
import { MongoClient, type Db } from "mongodb";

/* ── MongoDB Atlas: the database the admin panel manages ───────
   MONGODB_URI  connection string. Server-only: never give it a NEXT_PUBLIC_
                prefix. Best a database user that can only do what the site
                needs (see CLAUDE.md).
   MONGODB_DB   optional database name; otherwise the one in the URI.
   The site reads `products`, `settings` and the `media` photo files, and
   writes `enquiries`, `counters`, `orders`, `users`, `payments` and the
   customer sign-in records (`customercodes`, `customerattempts`). Their shape
   is set by the admin panel's models.

   One client per server process. It is kept on globalThis so dev reloads
   and warm serverless calls reuse it instead of opening new connections. */

const store = globalThis as typeof globalThis & { ozttroMongo?: Promise<MongoClient> };

export const hasDatabase = () => !!process.env.MONGODB_URI?.trim();

/* The connected client. Transactions need it: they run on one of its sessions. */
export function getClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error("MONGODB_URI must be set: products, enquiries and orders live in MongoDB Atlas.");

  store.ozttroMongo ??= new MongoClient(uri, {
    appName: "ozttro-site",
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 8_000,
  })
    .connect()
    .catch((err) => {
      /* Let the next request try again instead of caching the failure */
      store.ozttroMongo = undefined;
      throw err;
    });
  return store.ozttroMongo;
}

export async function getDb(): Promise<Db> {
  return (await getClient()).db(process.env.MONGODB_DB?.trim() || undefined);
}
