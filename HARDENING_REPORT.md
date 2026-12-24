# Security and hardening report

Scope of this pass: public catalogue data access, quote-form protection, images and branding, business claims,
dependencies, backend integrity, testing. The visual design was not changed.

## 1. Database security

**Finding (confirmed on a real Postgres):** before this change an anonymous visitor could read
`cost_price`, `supplier`, `stock_quantity`, `warehouse` and `selling_price` of every active product, because the
policy "Public can view active products" exposed all columns, and every signed-in customer could too.

**Fix: two migrations (new files; no existing migration was edited):**

| File | What it does | When to apply |
| --- | --- | --- |
| `supabase/migrations/20261207100000_public_products_view.sql` | Creates view `public.public_products`: active products only, and only public columns. Grants SELECT to `anon`, `authenticated`, `service_role`. Additive. | **Before** deploying the new website code |
| `supabase/migrations/20261207100100_restrict_public_products_access.sql` | Drops the policy "Public can view active products"; revokes all `anon` access to `products`; revokes `anon` from tables it never needs; removes `TRUNCATE/REFERENCES/TRIGGER` from API roles; stops new tables defaulting to `anon` access. Includes rollback SQL in the header. | **After** the new code is live (the old code reads `products` directly and would break) |

Public columns: `id, name, slug, short_description, description, category_id, image_url, gallery, tags, is_featured,
sku, product_code, brand, material, grade, dimensions, thickness, weight, color, applications, seo_title,
meta_description, og_image_url, created_at, updated_at`. To expose another field, add it to the view.

Unchanged: staff/admin policies on `products`, categories, inventory, orders, quotes, messages, newsletter,
settings, profiles and roles. The admin dashboard reads `products` as a signed-in staff user and keeps full access.

Code: all public catalogue queries now use `public_products` (`src/lib/catalog.functions.ts`). Types for the view were
added by hand to `src/lib/supabase/types.ts` and `src/integrations/supabase/types.ts`; regenerate them with the
Supabase CLI when convenient.

**Audit notes (existing policies, reviewed, not changed):**
- `quotes`, `messages`, `newsletter_subscribers`: anon insert was already revoked. Writes only go through the
  server (service role). Good; that is what makes the new rate limits effective.
- `site_settings`: public read is limited to `is_public = true` rows. Good.
- `reviews`: public read limited to approved reviews. Good.
- `storage.objects` "Public read media" exposes everything in the `media` bucket to the public. Fine for product
  images; do not store private files there.
- **Needs your attention:** `handle_new_user()` grants **admin** automatically to anyone who signs up with
  `francisizegbune@gmail.com` or `izegbunehillary7@gmail.com` while no owner exists. If Supabase Auth's
  "Confirm email" is OFF, a stranger could register one of those addresses first. Make sure email confirmation is ON.
- Supabase's database linter will flag `public_products` as a "security definer view". That is intentional; the
  view's column list is the control.

## 2. Quote-form protection (`src/lib/public-form-guard.server.ts`, `src/lib/quotes.functions.ts`)

Layers, in order: same-origin check; per-IP limit (5 per 10 min, 20 per day); invisible honeypot field; signed
anti-bot token issued when the dialog opens (must be 4 s to 3 h old); content checks (markup, link stuffing,
control characters); database-backed limits (3 per email per hour, 60 per hour and 300 per day overall); a
repeated request for the same product by the same email within 24 h returns the original quote instead of creating
another. Server validation also covers email, phone format, quantity range, lengths and product id. The quote still
writes the same `quotes` row plus the same admin notification and activity-log entries, so `/admin/quotes` is unchanged.
Contact and newsletter endpoints got a per-IP limit (8 per 10 min, 30 per day).

Limits you should know about:
- The **per-IP limit lives in server memory**. On serverless hosting each instance counts separately, so it is a speed
  bump, not a guarantee. Add your host's firewall/edge rate limiting (Vercel Firewall, Cloudflare) for hard limits.
  The email, duplicate and global limits count rows in `quotes`, so they hold across instances.
- The client IP is read from `cf-connecting-ip`, `x-vercel-forwarded-for`, `x-real-ip`, then `x-forwarded-for`. This
  is only trustworthy behind a proxy/platform that sets them (Vercel, Cloudflare).
- No CAPTCHA. A determined human or a paid solving service is not stopped. Cloudflare Turnstile is the natural next step.
- Optional env var `QUOTE_FORM_SECRET` (16+ characters) signs the token. If unset, a key derived from the service-role
  key is used.

## 3. Images and branding
`hero-beams.jpg` and `hero-delivery.jpg` (showing other companies' names) are **deleted from the project** and replaced
by two generated, text-free placeholders: `src/assets/placeholder-structural.jpg` and `placeholder-supply.jpg`
(see `src/assets/PLACEHOLDERS.md`; generator in `scripts/`). Imports were updated in the hero, Industries, supply
section and catalogue header. `hero-pipes.jpg`, `about-bg.jpg`, `owner.jpg` and `public/products/*` were checked by eye and
show no third-party names (`galvanized-pipes.jpg` has garbled embossed lettering, not a readable brand). The old
files still exist in git history; rewrite history if that matters to you.

## 4. Business claims
All statistics, certification, delivery-coverage, experience and opening-hours statements now flow from
`src/lib/company-claims.ts`. Unverified ones are replaced by neutral wording or hidden, including in the page
description and structured data. See `CLAIMS_FOR_CONFIRMATION.md`. Testimonials are kept but flagged (one switch hides them).

## 5. Dependencies
`package-lock.json` was out of sync (`npm ci` failed: missing `@emnapi/core`, `@emnapi/runtime`). Regenerated with
`npm install --package-lock-only`: **zero package version changes**; only the optional WebAssembly fallback entries of
`@tailwindcss/oxide` were re-nested. Windows, Linux and macOS binaries are all still in the lockfile. No framework upgrades.
`bun.lock` was not modified (its check could not complete here because the sandbox blocks bun downloads).

## 6. Backend integrity
No change to authentication, admin routes, auth middleware, existing migrations, or other tables; no new tables. New
database objects: one view. Admin product, inventory, quote and message operations were exercised through the real
API as a staff user (see Testing).

## 7. Testing: what was tested against what

**NONE of the tests below ran against your live Supabase project.** I have no access to it.

| Environment | What it is | Result |
| --- | --- | --- |
| **A. Local Postgres with your real migrations** | PostgreSQL (embedded) + all 12 existing migrations + the 2 new ones. Supabase's `auth`/`storage` schemas and the `anon`/`authenticated`/`service_role` roles are small stand-ins I wrote. Role-based SQL checks (81): anon cannot read cost data via any path, drafts hidden, staff keep full access, quotes/messages/newsletter closed to anon, migrations idempotent. | 81/81 pass |
| **B. Local PostgREST + Postgres + the built website** (built with the lockfile's pinned versions via `npm ci`) | The website's server code talking to a real PostgREST API in front of environment A, with real JWT roles. Functional (50): all public routes, refresh, search/filter/sort/pagination, product pages, 404s, quote dialog, contact, newsletter, `/auth`, `/admin` redirect, mobile menu. Abuse + admin API (45): forged/tampered/instant tokens, honeypot, cross-site origin, link spam, validation, SQL-looking input, per-email/IP/global limits, contact limit, staff create/update/delete product, inventory, quote status, messages, customer and anon boundaries. Layout/claims/images (34): no overflow at 1920/1440/1024/768/390/360, homepage makes no product query, unverified claims absent, no branded images, reduced motion, keyboard, hero controls. | 50/50, 45/45, 34/34 |
| C. Earlier mock-API run | Hand-written fake REST server (first redesign pass). Superseded by B. | 49/49 + 9/9 |
| **D. Live Supabase** | Not tested | n/a |

Not tested anywhere: logging into the admin UI (needs Supabase Auth); a real browser against your real data;
Supabase's own Auth/email confirmation; real WhatsApp links opening the app; Google Fonts loading (sandbox is offline).
When the verified claims are switched on, two checks failed only because my script read the stat counters before
their count-up animation finished (labels and values are present).

Also run: `npm run smoke:ssr` on both Vite 8.2.2 (pinned) and 8.4.2 (newest allowed); backend-down check (catalogue shows its error page with header/footer, homepage still renders).

Static checks: `tsc --noEmit` 0 errors; `vite build` succeeds; ESLint reports no real rule violations in changed files (the
only messages are Prettier line-ending/wrapping in older CRLF files that were edited in place).

## 7a. Defect found and fixed in my first delivery (build crash on the pinned Vite)

**Severity: high. Affected the redesign zip I sent earlier, not your original site.**
With the exact versions in your `package-lock.json` (Vite 8.2.2), every page of the first redesign returned HTTP 500:
`TypeError: createSsrRpc is not a function`. `tsc` and `vite build` both passed, and my first tests used a newer
Vite (8.4.x), so it was not caught. Your original code (before my changes) does not have the problem.

Cause: the bundler split the server into chunks that import each other in a circle. My new files read imported
values or called server functions while the bundle was still initialising (a static `catalog.functions` import in the
sitemap route, route-level constants built from `siteConfig`, and catalogue state components that pulled the footer
into the router bundle).

Fix (no dependency or config changes):
- catalogue route loaders and the sitemap now `import()` the server-function module when they run, not at module load;
- the `/products` header/footer moved into a layout route (`src/routes/products.tsx`), so the loading, error and
  not-found components are plain content and no longer drag the footer into the router bundle;
- route files no longer read imported values at module level (the page title is built inside `head()`).

Guard against a repeat: `npm run smoke:ssr` (after `DEPLOY_PRESET=node-server npm run build`) starts the production
server with no database and checks that every page answers. It passes on the pinned Vite 8.2.2 **and** on the newest
version in range (8.4.2).

## 8. Outstanding issues
1. Apply the two migrations to the live database in the order above, then smoke-test `/products`, a product page,
   a quote, and the admin products/quotes pages with a real staff login.
2. Confirm or remove the claims in `CLAIMS_FOR_CONFIRMATION.md`; confirm testimonials.
3. Replace the placeholder images with real IZEMS photography.
4. Add edge rate limiting / CAPTCHA if spam appears (section 2).
5. Make sure Supabase Auth "Confirm email" is ON (section 1).
6. Rotate the service-role key and Vercel token that were in the uploaded `.env.local` if that file was ever shared.
7. Out-of-stock products are hidden from the public site (the view only publishes `active`). Showing them as
   "unavailable" needs a deliberate change to the view.
8. Product variations and prices are not shown (no variants table; prices kept private).
9. `terms.tsx` still states delivery "across Nigeria" (legal text, not edited).

## 9. Run locally
```bash
npm ci                      # clean install from the fixed lockfile (Node 20+)
cp .env.example .env        # fill in your Supabase URL, publishable key, service-role key
npm run dev                 # http://localhost:8080
npm run build               # production build
DEPLOY_PRESET=node-server npm run build && npm run smoke:ssr   # optional: prove the built site starts
```
Database (once, in order): `supabase db push` (or paste each new file into the Supabase SQL editor): first
`20261207100000_public_products_view.sql`, deploy, then `20261207100100_restrict_public_products_access.sql`.
