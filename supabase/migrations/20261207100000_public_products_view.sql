-- ============================================================================
-- 1 of 2: public catalogue view  (ADDITIVE, safe to apply at any time)
--
-- The public website must only ever see fields that are meant to be public.
-- This view exposes exactly those columns, for ACTIVE products only. It
-- deliberately leaves out: price, selling_price, cost_price, supplier,
-- warehouse, stock_quantity, low_stock_threshold, min_stock, max_stock, status.
--
-- The view runs with its owner's rights (it is NOT security_invoker), so it can
-- read public.products even after migration 2 removes direct public access.
-- security_barrier stops a caller's filter functions from seeing rows or
-- columns that the view hides. Supabase's linter may flag a "security definer
-- view": that is intentional here, and the column list below is the control.
--
-- To make another field public later, add it to this column list explicitly.
-- ============================================================================
CREATE OR REPLACE VIEW public.public_products
WITH (security_barrier = true) AS
SELECT
  p.id,
  p.name,
  p.slug,
  p.short_description,
  p.description,
  p.category_id,
  p.image_url,
  p.gallery,
  p.tags,
  p.is_featured,
  p.sku,
  p.product_code,
  p.brand,
  p.material,
  p.grade,
  p.dimensions,
  p.thickness,
  p.weight,
  p.color,
  p.applications,
  p.seo_title,
  p.meta_description,
  p.og_image_url,
  p.created_at,
  p.updated_at
FROM public.products p
WHERE p.status = 'active';

REVOKE ALL ON public.public_products FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.public_products TO anon, authenticated, service_role;

COMMENT ON VIEW public.public_products IS
  'Public-safe projection of active products. The website reads this, never public.products.';
