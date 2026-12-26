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
  - Online payment through Razorpay; there is no Cash on Delivery. The order and the customer's record are saved together, and staff get an email once it's paid (sections 3.2 and 3.4).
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
| Orders | Shows the orders the site saves. Tracks status (awaiting payment, placed, confirmed, shipped, delivered, cancelled). |
| Products | Manages the catalogue, prices, availability and images. The site reads them from the database. |
| Settings | Shipping fee, per-order limit, and the switch that opens checkout ("Accept orders with online payment"). |
| Payments | Shows the Razorpay payments the site records from Razorpay's webhook. |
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

### 3.2 Orders and customer accounts: done

- **Customers sign in when they pay**: they fill in the checkout, press Pay, and enter a 6-digit code emailed through Resend (no password), in a pop-up that then carries on to the payment. The first sign-in creates their account: the admin's `User` record, one per email. Under **My account** (`/account`) they see their orders with their progress (placed, confirmed, shipped, delivered, and the courier and tracking number staff enter), each order's own page, and **My details** (name, phone, address), which the checkout starts with. Customers get no order email from the site; Razorpay sends the payment receipt.
- Customers pay online when they order; there is no Cash on Delivery. The site writes `orders` and `users` straight into the database (`src/lib/order-store.ts`), following the admin's `Order` and `User` models and its pricing rules: catalogue price, the settings' shipping fee and per-order limit, `OZT-YYMMDD-XXXX` references. Two copies of the pricing logic now exist, so change them together.
- **An account's details change only while its owner is signed in:** at checkout (saved for next time) or under My details. The order's email is always the signed-in one. Each order keeps its own copy of the details.
- **The payment session and the account are saved together.** The Razorpay order comes first. Then one database transaction updates the signed-in customer's account and saves the order (`awaiting_payment`). Either both are saved or neither is.
- The order becomes `placed` when the payment is confirmed (3.4), and staff get an email (`ORDER_ALERT_EMAIL`).
- Checkouts that were never paid stay `awaiting_payment`, listed under their own tab in the admin.

### 3.3 Products: done

- The cardamom pack was seeded into the shared database (`npm run seed` in `oztro-admin`). The site's hard-coded copy was removed, so the database is the only source.
- **Reading:** `src/lib/catalogue.ts` reads the live products from the `products` collection on the server. It caches the result under the `products` tag and refreshes it every hour.
- **Refreshing:** when staff save a product, the admin calls `POST {site}/api/revalidate` with `REVALIDATE_SECRET`, and the change shows on the next visit. If that call fails, the hourly refresh catches up. If the database is down, the site keeps serving its last copy.
- **New products:** `/shop/[slug]` no longer sets `dynamicParams = false`, so a product added in the admin works without a redeploy. The Shop page switches from the feature band to a grid once there are two products.
- **Stock:** staff can mark a product out of stock. The product page then hides "Buy now", and checkout refuses the product.
- **Images:** the admin makes the 320, 640 and 1200 px 4:5 WebP variants on upload and stores them in GridFS. This site serves them itself at `/api/media/<id>-<width>.webp` with a one-year cache, so `imageSrcSet()` works unchanged. Seeded photos keep their paths in `public/products/`.
- **Bulk enquiries:** `/api/enquiries` checks the product against the live catalogue.

### 3.4 Online payment (Razorpay): built, waiting for the keys

1. ~~Publish the policy pages Razorpay asks for.~~ Done: `/privacy-policy`, `/terms`, `/refund-policy`, `/shipping-policy`, plus `/contact` and `/about`, all linked from the footer. Checkout links the terms and refund policy next to the Pay button. Before applying, Razorpay also needs:
   - ~~A visible price on the product page and checkout.~~ Done: ₹1,450 with free shipping, both read from the database.
   - The site live on its domain. Give Razorpay `/shop` as the pricing page.
   - A sample invoice. To "Is login required?" the answer is now **Yes**: customers sign in with an emailed code to pay. No test login is needed, as reviewers can sign in with any email address of their own and get a code.
2. ~~**Payment flow.**~~ Done:
   - `POST /api/orders`: the server works out the total from the database and creates the payment session (3.2).
   - The browser opens Razorpay Checkout with the key id the server sends.
   - `POST /api/orders/confirm`: the server verifies Razorpay's signature, fetches the payment and places the order.
   - Razorpay's webhook comes to this site (`/api/webhooks/razorpay`). It records payments and places the order if the customer closed the page first.
3. **To switch it on:**
   1. Put the test keys (`rzp_test_…`) in `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`, and the Resend settings, here and in Vercel.
   2. In the Razorpay Dashboard (test mode), add a webhook to `https://www.ozttro.in/api/webhooks/razorpay` with the events `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid` and `refund.processed`. Put its secret in `RAZORPAY_WEBHOOK_SECRET`.
   3. In the admin's Settings, tick "Accept orders with online payment".
   4. Pay for an order with Razorpay's test card or UPI. Check it shows as Placed and Paid in the admin, and that the staff email arrives.
   5. Once Razorpay activates the account, swap in the live keys (`rzp_live_…`) and add the webhook again in live mode.

## 4. Environment variables

Set these in Vercel → Project → Settings → Environment Variables. For local work, put them in `.env.local` or `.env`. Both are git-ignored, and `.env.example` is the committed template.

| Variable | Where | Needed for | Can the browser see it? |
|---|---|---|---|
| `MONGODB_URI` | Site and admin | Site: products and photos (including at build time), enquiries. Use a separate, limited database user for each app. | **Never** |
| `MONGODB_DB` | Site and admin | Optional, if the database name isn't in the URI | No |
| `REVALIDATE_SECRET` | Site and admin | Product updates (3.3) | No |
| `RAZORPAY_KEY_ID` | Site server | Razorpay orders; sent to the browser to open Razorpay Checkout (3.4) | Yes, it's public by design |
| `RAZORPAY_KEY_SECRET` | Site server | Creating Razorpay orders and verifying payments (3.4) | **Never** |
| `RAZORPAY_WEBHOOK_SECRET` | Site server | Checking Razorpay's webhook (3.4) | **Never** |
| `CUSTOMER_SESSION_SECRET` | Site server | Customers' sign-in: signs their cookie and their sign-in codes. At least 32 random characters; changing it signs every customer out. Without it nobody can sign in, so nobody can check out. | **Never** |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RESEND_FROM_NAME` | Site server | Customers' sign-in codes and emails to staff about paid orders, sent through Resend's API. The site never uses the company mail server. | **Never** (the key) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_EMAIL`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME` | Admin only | The company mail server: the admin's sign-in codes | **Never** |
| `ORDER_ALERT_EMAIL` | Site server | Who gets the new-order emails (default ozttroexport@gmail.com) | No |

## 5. Deploying

The live Contact form still sends by email. Once this work is deployed, the site depends on the database, not on the admin app:
- **The build reads the catalogue.** Without `MONGODB_URI`, or with the database unreachable, the Vercel build fails. This is deliberate: an empty shop never goes live.
- The Contact form and the bulk enquiry pop-up save into the database. Staff need the admin panel to read them.
- Checkout needs a signed-in customer, saves orders and accounts into the database, and is closed until the Razorpay keys are set and staff switch on online payment.

**Order:**
1. In Atlas → Network Access, allow access from anywhere (`0.0.0.0/0`). Vercel has no fixed IP addresses.
2. In Atlas → Database Access, create a database user for the site with only the rights listed in `CLAUDE.md`.
3. Set `MONGODB_URI` (with that user) and `REVALIDATE_SECRET` in this project's Vercel settings. Set `SITE_URL` and the same `REVALIDATE_SECRET` in the admin's, so product edits refresh the site.
4. Verify a sending domain in Resend (auth.ozttro.in is verified; the "From" address must be on it, e.g. orders@auth.ozttro.in). Set `CUSTOMER_SESSION_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, the `RESEND_*` values and `ORDER_ALERT_EMAIL` here. Set the `SMTP_*` values in the admin, for its sign-in codes.
5. Run the admin's `npm run seed` once against Atlas, so the indexes exist: one account per email, the order lookups, and the ones that make MongoDB delete used sign-in codes and old sign-in attempts on its own. It adds what's missing and never overwrites.
6. Deploy this site. Deploy the admin, with a staff login, so staff can read the enquiries and orders.
7. Add the Razorpay webhook, switch on "Accept orders with online payment" in the admin's Settings, and make a test payment (3.4).

## 6. Open items

Waiting on the business:
- [x] Product price: ₹1,450, set in the database on 20 December 2026. Staff can change it in the admin.
- [x] Shipping fee: free (`0`), set in the database's shop settings on 20 December 2026. Checkout reads it from there, and staff can change it on the admin's Settings page, as they can the per-order limit.
- [x] Cash on Delivery: not offered. Customers pay online when they order (decided 22 December 2026).
- [ ] Razorpay keys (test, then live), and the webhook set up in the Razorpay Dashboard (3.4).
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
2. ~~**Orders.**~~ Done. Paid orders and customer accounts are saved straight into the database; customers sign in with an emailed code and follow their orders under My account.
3. ~~**Products.**~~ Done. The site reads the catalogue from the database and refreshes through `/api/revalidate`.
4. **Online payment.** Built. Waiting for the Razorpay keys, then test it and switch it on in the admin (3.4).
5. **Newsletter.** Footer signups go to the admin panel.
