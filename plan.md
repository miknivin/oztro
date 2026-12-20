# OZTTRO website: plan and admin panel integration

Status as of 20 December 2026.

## 1. Where things stand

**Live on Vercel:** the redesigned marketing site (Home, About, Service, Contact). It has a light theme, works on mobile, and the Home page uses the hero video as its background.

**Built, waiting to be deployed:**
- **Shop and product page** for Natural Indian Green Cardamom (1 Kg). This includes:
  - a gallery with a full-screen lightbox
  - a product band on Home
  - a Shop link with a "New" badge in the menu
- **Checkout:**
  - Cash on Delivery only. "Pay online" is disabled and shows the tooltip "Online payment disabled temporarily".
  - Searchable country and state selects, with India as the default.
  - Required fields marked with a red `*`.
- **Bulk enquiry pop-up,** opened from every "Bulk enquiry" button so buyers stay on the page.
- **Enquiries into the database:** the Contact form and the bulk enquiry pop-up post to `/api/enquiries`, which saves them in MongoDB, where staff see them in the admin panel (section 3.1).

## 2. Admin panel

The admin panel is a separate web app (`oztro-admin`, its own repo), and it has been built. **Both apps use the same MongoDB Atlas database.** This site reads and writes the database directly, from its own server only. The browser never sees the connection string. The admin app can be down without affecting the site. The only call between the apps is the admin asking the site to refresh its product cache (`POST /api/revalidate`).

Scope:

| Area | What the admin panel does |
|---|---|
| Enquiries | Shows the bulk and general enquiries the site saves. Tracks status (for example new, contacted, quoted, closed) and notes. |
| Orders | Receives checkout orders. Tracks status (placed, confirmed, shipped, delivered, cancelled). |
| Products | Manages the catalogue, prices, availability and images. The site reads them from the database. |
| Settings | Shipping fee, and where Cash on Delivery is offered. |
| Payments | Records Razorpay payments once online payment is switched on. |
| Newsletter | Stores subscribers from the footer form. That form isn't connected yet. |

Rules for both sides:
- **The admin's Mongoose models define the documents.** This site writes `enquiries` and `counters` in exactly the shape the admin would (`src/lib/enquiry-store.ts`), and reads `products` and the GridFS `media` bucket. If the admin changes one of those, change the site too.
- Give the site its own Atlas database user, limited to those collections (see `CLAUDE.md`). Don't reuse the admin's user, which can read staff logins and orders.
- Prices and totals are always worked out on a server from the catalogue. They are never taken from what the browser sends.
- The admin's website-facing API (`/api/enquiries`, `/api/products`, `/api/settings`, `/api/orders`, `/api/newsletter`) still exists, but this site no longer calls it.

## 3. Integration contract

### 3.1 Enquiries: done

The Contact form and the bulk enquiry pop-up post to this site's `/api/enquiries`:
1. The route checks the origin, applies a size limit, drops anything that fills the honeypot field, and re-validates with `parseEnquiry`. For a bulk enquiry, the product must be live in the catalogue.
2. `saveEnquiry()` stores it in the `enquiries` collection with status `new`, and returns a reference from the `counters` collection (`ENQ-1001`, `ENQ-1002`, …). The customer sees that reference.
3. If the same enquiry arrives again within 10 minutes (same email, type, message and product/quantity), the customer gets the first reference and nothing is stored twice.

Staff see it in the admin panel straight away.

**What the customer sees when something fails:**

| Situation | `/api/enquiries` returns | Customer sees |
|---|---|---|
| Missing or invalid fields | 400 | Errors next to the fields (the form catches these first) |
| `MONGODB_URI` not set | 503 | "We couldn't send your enquiry just now. Please try again, or email us at ozttroexport@gmail.com." |
| Database unreachable | 502 | Same message |
| Spam trap filled in | 200, nothing stored | "Enquiry sent" |

### 3.2 Orders: to build

**Today:** checkout builds an `Order` (`src/data/checkout.ts`) and opens a pre-filled email to ozttroexport@gmail.com. The customer then sees a "Send the email to place your order" screen.

**Decide first:** enquiries now go straight into the database (3.1). Orders can do the same, with the site writing `orders` and copying the admin's pricing rules (`oztro-admin/src/lib/orders.ts`: catalogue price, settings shipping fee, COD countries, retail limit, `OZT-` references). Or they can go through the admin's existing `POST /api/orders`, which already has those rules and is tested. Going direct means two copies of the pricing logic to keep in step.

**Plan (through the admin API):**
1. Add `POST /api/orders` to this site, built the same way as `/api/enquiries`.
   - It takes the product slug, quantity, customer details and payment method.
   - It looks up the price and shipping fee from the catalogue, and builds the `Order` with server-side totals.
2. The site then sends:
   ```
   POST {ADMIN_API_URL}/orders
   ```
   The body is an `Order`: `items[]`, `totals`, `payment` (`"cod"` or `"online"`), and a `customer` object with email, phone, name, company, address lines, city, state, postal code, country, GSTIN and notes.
3. The admin panel creates the order and returns its reference. Decide which side assigns references. Today the site makes `OZT-YYMMDD-XXXX`, but it's cleaner if the admin panel owns them.
4. Replace the email screen in `CheckoutPage` with a "Order placed" confirmation.

### 3.3 Products: done

- The cardamom pack was seeded into the shared database (`npm run seed` in `oztro-admin`). The site's hard-coded copy was removed, so the database is the only source.
- **Reading:** `src/lib/catalogue.ts` reads the live products from the `products` collection on the server. It caches the result under the `products` tag and refreshes it every hour.
- **Refreshing:** when staff save a product, the admin calls `POST {site}/api/revalidate` with `REVALIDATE_SECRET`, and the change shows on the next visit. If that call fails, the hourly refresh catches up. If the database is down, the site keeps serving its last copy.
- **New products:** `/shop/[slug]` no longer sets `dynamicParams = false`, so a product added in the admin works without a redeploy. The Shop page switches from the feature band to a grid once there are two products.
- **Stock:** staff can mark a product out of stock. The product page then hides "Buy now", and checkout refuses the product.
- **Images:** the admin makes the 320, 640 and 1200 px 4:5 WebP variants on upload and stores them in GridFS. This site serves them itself at `/api/media/<id>-<width>.webp` with a one-year cache, so `imageSrcSet()` works unchanged. Seeded photos keep their paths in `public/products/`.
- **Bulk enquiries:** `/api/enquiries` checks the product against the live catalogue.

### 3.4 Online payment (Razorpay): to build once the keys arrive

1. ~~Publish the policy pages Razorpay asks for.~~ Done: `/privacy-policy`, `/terms`, `/refund-policy`, `/shipping-policy`, plus `/contact` and `/about`, all linked from the footer. Checkout links the terms and refund policy next to "Place order". Before applying, Razorpay also needs:
   - ~~A visible price on the product page and checkout.~~ Done: ₹1,450 with free shipping, both read from the database.
   - The site live on its domain. Give Razorpay `/shop` as the pricing page.
   - A sample invoice, and the answer "No" to "Is login required?" (the shop has no accounts).
2. **Payment flow:**
   - The site's server creates the Razorpay order, using the server-side total and `RAZORPAY_KEY_SECRET`.
   - The browser opens Razorpay Checkout with the public key id.
   - The site's server verifies the payment signature.
   - Razorpay webhooks go to the admin panel, which keeps the payment record.
3. Switch on "Pay online" in `CheckoutPage`: remove `disabled` and the tooltip.

## 4. Environment variables

Set these in Vercel → Project → Settings → Environment Variables. For local work, put them in `.env.local` or `.env`. Both are git-ignored, and `.env.example` is the committed template.

| Variable | Where | Needed for | Can the browser see it? |
|---|---|---|---|
| `MONGODB_URI` | Site and admin | Site: products and photos (including at build time), enquiries. Use a separate, limited database user for each app. | **Never** |
| `MONGODB_DB` | Site and admin | Optional, if the database name isn't in the URI | No |
| `REVALIDATE_SECRET` | Site and admin | Product updates (3.3) | No |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Site | Razorpay Checkout (3.4) | Yes, it's public by design |
| `RAZORPAY_KEY_SECRET` | Site server | Creating orders and verifying payments (3.4) | **Never** |
| `RAZORPAY_WEBHOOK_SECRET` | Admin | Razorpay webhooks (3.4) | No |

## 5. Deploying

The live Contact form still sends by email. Once this work is deployed, the site depends on the database, not on the admin app:
- **The build reads the catalogue.** Without `MONGODB_URI`, or with the database unreachable, the Vercel build fails. This is deliberate: an empty shop never goes live.
- The Contact form and the bulk enquiry pop-up save into the database. Staff need the admin panel to read them.

**Order:**
1. In Atlas → Network Access, allow access from anywhere (`0.0.0.0/0`). Vercel has no fixed IP addresses.
2. In Atlas → Database Access, create a database user for the site with only the rights listed in `CLAUDE.md`.
3. Set `MONGODB_URI` (with that user) and `REVALIDATE_SECRET` in this project's Vercel settings. Set `SITE_URL` and the same `REVALIDATE_SECRET` in the admin's, so product edits refresh the site.
4. Deploy this site. Deploy the admin, with a staff login, so staff can read the enquiries.

## 6. Open items

Waiting on the business:
- [x] Product price: ₹1,450, set in the database on 20 December 2026. Staff can change it in the admin.
- [x] Shipping fee: free (`0`), set in the database's shop settings on 20 December 2026. Checkout reads it from there, and staff can change it on the admin's Settings page. The retail limit (`MAX_QTY`) and the COD countries are still fixed in the site's code.
- [ ] Should Cash on Delivery be limited to India? It's currently offered for every country.
- [ ] Business details in `src/data/business.ts` (used by the Contact page, the footer and every policy):
  - Confirm the legal name. It now says "OZTTRO EXPORT", from the pack. It must match the GST and Razorpay KYC records.
  - Phone and WhatsApp numbers. The placeholders were removed, so the Contact page shows email only until these are set.
  - The Grievance Officer's name (required by the Consumer Protection (E-Commerce) Rules, 2020).
  - Confirm the policy numbers in `policy`: problems reported within 48 hours, quality claims within 7 days, a reply within 2 business days, refunds started within 2 business days.
- [ ] Have a lawyer review the four policy pages. They were drafted to match how the business works, not as legal advice.
- [ ] Clean product mockups. The current ones carry a faint "qoncept" watermark.
- [ ] A hero video without the AI sparkle watermark.
- [ ] The correct photo for the "Green Cardamom" export card on Home.

Site fixes:
- [ ] The newsletter subscribe button does nothing. Connect it to the admin panel.
- [ ] Set `metadataBase` to the production domain so social-share images get absolute URLs.

## 7. Phases

1. ~~**Enquiries.**~~ Done. They are saved straight into the database. Set `MONGODB_URI` in Vercel, then deploy this work.
2. **Orders.** The admin panel accepts `POST /orders`. The site adds `/api/orders` and drops the email step from checkout.
3. ~~**Products.**~~ Done. The site reads the catalogue from the database and refreshes through `/api/revalidate`.
4. **Online payment.** Policy pages, Razorpay keys, the payment flow, then switch on "Pay online".
5. **Newsletter.** Footer signups go to the admin panel.
