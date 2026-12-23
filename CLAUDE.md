# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Marketing site and small retail shop for OZTTRO, a spice exporter in Kerala, India. Built with Next.js 15 (App Router), React 18 and Tailwind CSS v4, and deployed on Vercel. **Every push to `main` deploys the live site.** The repo started as a Figma Make export and was later redesigned by hand.

A **separate admin panel web app** (`oztro-admin`, a sibling folder and separate repo) is where staff manage enquiries, orders, products and payments. **Both apps use the same MongoDB Atlas database.** This site reads products and photos from it and saves enquiries, orders, users and payments into it directly, so it doesn't depend on the admin app being up. It also receives Razorpay's webhook. The only call between the apps is the admin asking this site to refresh its cache. See [plan.md](plan.md) for the phases and the open items.

## Commands

```bash
npm install            # npm: package-lock.json is the lockfile Vercel installs from
npm run dev            # dev server on :3000
npm run build          # production build — the main verification step. Needs MONGODB_URI: it reads the catalogue
npm run start          # serve the production build
npx tsc --noEmit -p .  # type check only
```

There is no test suite. `npm run lint` (`next lint`) does nothing useful because ESLint isn't installed. The build prints a non-fatal "ESLint must be installed" warning.

## Architecture

### Routes and pages
- `app/` contains routes only. Each `page.tsx` sets metadata and renders a component from `src/app/components/` (for example, `app/contact/page.tsx` renders `ContactPage`). Most page components are client components that use `motion` animations.
- The `@/*` path alias maps to `src/*`. `app/layout.tsx` wraps every page in `MotionProvider` (`reducedMotion="user"`), `Navbar` and `Footer`.
- Home, `/shop` and `/shop/[slug]` are built from the catalogue in MongoDB and refresh every hour, or as soon as the admin calls `/api/revalidate`. `/shop/[slug]` pre-builds the live products; a product added later renders on its first visit, and slugs not in the catalogue return 404.
- `/checkout` is dynamic: it reads `?product=<slug>&qty=<n>`.
- API routes:
  - `/api/enquiries` saves enquiries.
  - `/api/media/<id>-<width>.webp` serves photos uploaded in the admin from GridFS, with a one-year immutable cache.
  - `/api/orders` starts a payment and `/api/orders/confirm` confirms it. `/api/webhooks/razorpay` receives Razorpay's webhook (see "Orders and payment" below).
  - `/api/revalidate` is called by the admin panel with `Authorization: Bearer {REVALIDATE_SECRET}` and `{ "tags": [...] }` after a product changes.

### The database (shared with the admin panel)
- `src/lib/db.ts` (server-only) holds one `MongoClient` per process, kept on `globalThis`. It reads `MONGODB_URI` and the optional `MONGODB_DB`. **The admin panel's Mongoose models define the documents.** This site reads and writes them with the plain `mongodb` driver, so it must follow those shapes:
  - `products`: read only. Live products have `status: "active"`. See `oztro-admin/src/models/Product.ts`.
  - `settings`: read only. `src/lib/settings.ts` reads `shippingFee` from the `_id: "site"` document: `null` shows "To be confirmed", `0` shows "Free". It is cached under the `settings` tag, which the admin refreshes after a save, with a one-hour fallback. See `oztro-admin/src/models/Settings.ts`.
  - `media.files` / `media.chunks` (GridFS bucket `media`): read only. Uploads are named `<id>-320/640/1200.webp`.
  - `orders` and `users`: `src/lib/order-store.ts` writes them, mirroring the admin's `Order` and `User` models, `createOrder()` pricing and `newOrderReference()` (`OZT-YYMMDD-XXXX`, India date). A new checkout saves the user and the order **in one transaction**, which needs a replica set: Atlas is one; a plain local `mongod` isn't.
  - `payments`: `src/lib/razorpay-webhook.ts` writes them from Razorpay's webhook, mirroring the admin's `Payment` model. Staff see them on the admin's Payments page.
  - `enquiries` and `counters`: `src/lib/enquiry-store.ts` writes them. It mirrors the admin's `createEnquiry()` (the 10-minute duplicate check and lower-case email), `nextEnquiryReference()` (`ENQ-1001…`) and the `Enquiry` model's fields and defaults. When those change in the admin, change this file too.
- The site never touches the other collections: staff logins, sign-in codes or subscribers. Give it its own Atlas database user, limited to `find` on `products`, `settings`, `media.files` and `media.chunks`, `find`/`insert` on `enquiries`, and `find`/`insert`/`update` on `counters`, `orders`, `users` and `payments`. Then a leaked site key can't read staff logins.

### Products
- `src/lib/catalogue.ts` (server-only) reads the live products with `unstable_cache` under the `products` tag, with a one-hour fallback refresh. If the database is down, pages keep the last copy. With no copy at all, the page or build fails loudly. It drops any record without a valid slug, name or photo, so one bad record can't crash the shop.
  - Image `base`: seeded photos keep their path on this site (`public/products/<slug>/<name>-{320,640,1200}.webp`, 4:5). Photos uploaded in the admin become `/api/media/<mediaId>`. Either way, `imageSrcSet()` appends the width.
- Pages call `getProducts()` and pass plain `Product` objects to client components. They also wrap their content in `ProductOptionsProvider`, which feeds the bulk enquiry pop-up's product list.
- `src/data/products.ts` holds only the `Product` type and display helpers (`imageSrcSet`, `formatPrice`), so client components can import it. Product data lives in the database, and staff edit it in the admin. The first product was added by the admin's `npm run seed`. Don't add a local copy.
  - `price: null` makes the UI show "To be confirmed".
  - `inStock: false` (set by staff) replaces "Buy now" with an out-of-stock note, and checkout refuses the product.

### `src/data/` — shared types and rules
- `checkout.ts` holds the checkout form's rules (`checkoutErrors()`, shared by the browser and `/api/orders`), `parseCheckout()`/`parseConfirm()` for the API routes, `orderTotals()` and `MAX_QTY` (the default limit, quoted in the Terms). The checkout page loads the shipping fee, the live per-order limit and the online-payment switch from the database (`getShopSettings()`) and passes them in.
- `enquiries.ts` defines four things:
  - `BulkEnquiry` and `GeneralEnquiry`: a checked enquiry, ready to store.
  - The `*Input` types: what the browser sends.
  - `parseEnquiry()`: server-side re-validation.
  - `sendEnquiry()`: the browser's POST to `/api/enquiries`.
- `countries.ts` was generated at build time: CLDR names, dial codes and search keywords, plus state lists for India and the GCC countries. India is the default country.
- `business.ts` is the single source for the legal name, address, email, phone, hours, FSSAI number, Grievance Officer and the policy numbers (delivery window, claim periods, refund timings). The Contact page, the footer and every policy page read from it. Change a number here, not in the copy. `phone`, `whatsapp` and `grievanceOfficer.name` are `null` until the business supplies them, and the UI hides them while they are.
- `src/lib/validation.ts` holds the email and phone rules shared by the browser forms and the API route. Keep React out of it so route handlers can import it.

### How submissions leave the site
- **Enquiries.** This covers the Contact page form and the "Bulk enquiry" pop-up.
  - The browser posts to `/api/enquiries`. The route checks the origin, applies a size limit, drops anything that fills the `website` honeypot field, and runs `parseEnquiry`.
  - For a bulk enquiry, the route checks the product against the live catalogue.
  - `saveEnquiry()` stores it in MongoDB and returns the `ENQ-` reference, which the customer sees. Staff see the enquiry in the admin panel.
  - Without `MONGODB_URI` the route returns 503. If the database can't be reached, it returns 502. Either way, the forms show an error.
  - `MONGODB_URI` is server-only. Never give it a `NEXT_PUBLIC_` prefix.
### Orders and payment
- **Customers pay online through Razorpay when they order. There is no Cash on Delivery.** The checkout is open only when staff tick "Accept orders with online payment" in the admin's Settings *and* `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` are set. A product also needs a price, and the shipping fee must be set.
- The flow (`src/lib/order-store.ts`):
  1. `POST /api/orders` re-checks the form, reads the price, shipping fee and per-order limit **fresh from the database** (never the page cache), and refuses with 409 if the total differs from what the page showed. It then creates the payment session: a Razorpay order first, then **one transaction** that creates or updates the user (one per email, latest details) and saves the order as `awaiting_payment` with its Razorpay order id. Either both are saved or neither is. A Razorpay order whose transaction failed is never handed to the browser.
  2. The browser opens Razorpay Checkout (`razorpay-checkout.ts`, script loaded on demand).
  3. `POST /api/orders/confirm` checks Razorpay's signature (HMAC of `order_id|payment_id` with the key secret), fetches the payment, and moves the order to `placed`.
- **The same page load with the same details is the same order** (an idempotency key from a per-page `attemptId`). Pressing Pay again reuses the order and its Razorpay order. If that earlier payment did go through, it is recorded instead of charging twice.
- **Razorpay's webhook comes here**, to `POST /api/webhooks/razorpay` (`src/lib/razorpay-webhook.ts`, secret `RAZORPAY_WEBHOOK_SECRET`). It checks the signature on the raw body, ignores repeated deliveries (`X-Razorpay-Event-Id`), records the payment in `payments` and on the order, and only moves payment states forward. It also moves `awaiting_payment` → `placed`, for customers who close the page before step 3.
  - **A payment is matched to an order only by its Razorpay order id**, which this server created and stored on the order. Never by the payment's `notes`: the customer's browser can set those.
  - The webhook and step 3 both make the move with a conditional update, so only one does. **Only the one that moves it emails staff** (`order-alert.ts`, `ORDER_ALERT_EMAIL`). Emails go out in `after()`, once the reply has been sent.
- **This site sends email through Resend's HTTP API** (`mail.ts`: `RESEND_API_KEY`, `RESEND_FROM_EMAIL` on a domain verified in Resend). **Never the company SMTP server**, which only the admin panel uses. The order email carries the idempotency key `order-alert/<order id>`, so Resend sends it once.
- Unpaid checkouts stay `awaiting_payment`. The admin lists them only under their own tab.
- `RAZORPAY_API_URL` and `RESEND_API_URL` point the server at stand-in APIs, for local tests only.

### Policy pages
- `/privacy-policy`, `/terms`, `/refund-policy` and `/shipping-policy` exist for Razorpay's website review and Indian consumer law. Each route renders a component from `src/app/components/policies/`, built on `LegalPage.tsx`: a server component, with no motion, that renders sections from data plus the shared `ContactDetails` and `GrievanceOfficer` blocks. `policyLinks` in `business.ts` feeds the footer and the "Other policies" lists.
- The policies describe what the site actually does. When behaviour changes, update the policy text in the same change. In particular, the privacy policy says the site uses **no analytics or advertising cookies**, and that Razorpay processes card data. Adding analytics, a pixel or a new data processor means updating it, along with `policy.updated`.
- Returns and refunds are reviewed manually by staff. Don't describe them as automatic anywhere.

### Forms
- `src/app/components/form.tsx` is the shared toolkit:
  - `Field`: label, red `*` for required fields, inline error.
  - `PhoneInput`: shows the country's dial code before the number.
  - `useForm`: errors appear after the first submit, or when someone leaves a field they filled in. `check()` focuses the first error.
  - Also `Select`, `FormAlert`, `SentPanel` and `Honeypot`.
- `Combobox.tsx` is the searchable select (Radix Popover + cmdk). Pass `modal` when it is used inside a Radix Dialog. Otherwise the dialog's scroll lock stops wheel scrolling in the list.
- Heavy UI loads on demand with `next/dynamic`, preloaded on pointerenter, focus or touchstart:
  - `BulkEnquiry.tsx` (the button) loads `BulkEnquiryDialog.tsx`.
  - The product gallery loads `ProductLightbox.tsx` (yet-another-react-lightbox).
  - Keep this pattern so that first-load JS on the Home and product pages stays small.

### Styling
- `app/globals.css` is the only stylesheet in use. It defines:
  - Tailwind v4 `@theme` tokens: `ink`, `body`, `subtle`, `brand`, `brand-dark`, `brand-soft`, `mist`, `line`, `live`, `live-soft`, `danger`, `pack`, `gold`.
  - The Manrope font.
  - The `page-container` utility.
- Use `page-container` for every section, the navbar and the footer so their edges line up.
- Shared pieces live in `section.tsx` (`primaryBtn`, `secondaryBtn`, `card`, `h2Cls`, `Eyebrow`, `IconTile`, `Pipeline`) and `animations.tsx` (`FadeUp`, `FadeLeft`, `FadeRight`, `Stagger`).
- When you extend `primaryBtn` or `secondaryBtn`, don't add a second utility of the same kind, such as another `py-*` or `text-[..]`. Which one wins is not guaranteed. Use `h-*` instead, or merge the classes with `cn` from `ui/utils.ts`.
- `next.config.ts` sets `images.unoptimized`, so pages use plain `<img>` with `srcSet`, not `next/image`.
- The navbar is transparent with white text only on `/` over the hero video (`public/hero-video.mp4`) before scrolling.

### Figma Make leftovers
- `src/imports/` holds the Figma-exported assets: hash-named PNGs and `svg-*.ts` modules that export SVG path strings, used as `svgPaths.pXXXX`. It is excluded from `tsconfig`. A PNG import may arrive as a string or as `StaticImageData`. The code handles both with `typeof x === "string" ? x : x.src`.
- The following are not used by the app; don't treat them as conventions:
  - `src/app/components/ui/` (the shadcn kit)
  - `src/app/components/figma/`
  - `src/styles/`
  - `default_shadcn_theme.css`
  - `guidelines/Guidelines.md` (an empty template)
  - Many `package.json` dependencies, such as MUI, emotion, react-slick and recharts.

### Repo notes
- `oztro-cardamon/` holds the client's original product photos (~30 MB) and the pack dieline PDF, which is the source of all product copy. It is git-ignored and stays on the owner's PC; don't commit it. The product WebPs were generated from it with sharp at quality 86.
- `.gitignore` excludes `.env` and `.env*.local`. `.env.example` lists the variables.
- `querySrv ECONNREFUSED` when connecting to Atlas means Node's DNS can't do the SRV lookup that a `mongodb+srv://` string needs. On the owner's Windows PC, the Wi-Fi's link-local IPv6 DNS (`fe80::1`) makes Node fall back to `127.0.0.1`. The local `.env` files therefore use Atlas's standard `mongodb://host1,host2,host3/...` string. Either form works on Vercel.
