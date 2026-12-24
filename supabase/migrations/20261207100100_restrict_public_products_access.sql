-- ============================================================================
-- 2 of 2: close direct public access to public.products  (APPLY AFTER the new
-- website code is deployed, because the new code reads public.public_products)
--
-- Before: the policy "Public can view active products" let anon AND every
-- signed-in customer read ALL columns of active rows, including cost_price,
-- supplier, stock_quantity and warehouse.
-- After:  only staff/admin can read public.products (their existing policy
-- "Staff can view all products" and "Staff manage products" are untouched).
-- The public reads public.public_products (migration 1).
--
-- ROLLBACK: recreate the dropped policy:
--   CREATE POLICY "Public can view active products" ON public.products
--     FOR SELECT TO anon, authenticated USING (status = 'active');
--   GRANT SELECT ON public.products TO anon;
-- ============================================================================

DROP POLICY IF EXISTS "Public can view active products" ON public.products;
REVOKE ALL ON public.products FROM anon;

-- Defence in depth. RLS already blocks these tables for anon, but Supabase's
-- default privileges grant anon full table privileges on new tables, so make
-- the intent explicit. All of these are only ever written/read by the server
-- (service role) or by signed-in staff.
REVOKE ALL ON public.profiles               FROM anon;
REVOKE ALL ON public.user_roles             FROM anon;
REVOKE ALL ON public.messages               FROM anon;
REVOKE ALL ON public.newsletter_subscribers FROM anon;
REVOKE ALL ON public.orders                 FROM anon;
REVOKE ALL ON public.order_items            FROM anon;
REVOKE ALL ON public.quotes                 FROM anon;
REVOKE ALL ON public.activity_log           FROM anon;
REVOKE ALL ON public.notifications          FROM anon;

-- Tables the public may read stay read-only for anon.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
  ON public.categories, public.site_settings, public.reviews FROM anon;

-- TRUNCATE is not subject to RLS, and nothing in the app needs these
-- privileges for API roles.
REVOKE TRUNCATE, REFERENCES, TRIGGER ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

-- Future tables created by the migration role are not exposed to anon by default.
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
