import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/lib/supabase/types";
import { CATALOG_PAGE_SIZE } from "@/lib/catalog-search";

/** Public, read-only Supabase client (publishable key, no session), or null if unconfigured. */
function createPublicClient() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

export type CatalogCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
};

export type CatalogProduct = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category_id: string | null;
  image_url: string | null;
  tags: string[];
  is_featured: boolean;
  sku: string | null;
};

/** Fetch active products + categories for public pages (SSR-safe). */
export const getCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicClient();
  if (!supabase) {
    return { categories: [] as CatalogCategory[], products: [] as CatalogProduct[] };
  }

  const [categoriesRes, productsRes] = await Promise.all([
    supabase
      .from("categories")
      .select("id,name,slug,description,sort_order")
      .order("sort_order", { ascending: true }),
    supabase
      .from("public_products")
      .select("id,name,slug,description,category_id,image_url,tags,is_featured,sku")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: true }),
  ]);

  if (categoriesRes.error) {
    console.error("[getCatalog] categories", categoriesRes.error);
  }
  if (productsRes.error) {
    console.error("[getCatalog] products", productsRes.error);
  }

  return {
    categories: (categoriesRes.data ?? []) as CatalogCategory[],
    products: (productsRes.data ?? []) as CatalogProduct[],
  };
});

const PUBLIC_SETTINGS_ALLOWLIST = [
  "owner_image_url",
  "company_name",
  "company_tagline",
  "business_email",
  "primary_phone",
  "additional_phones",
  "whatsapp_numbers",
  "business_address",
  "founder_name",
  "founder_role",
] as const;

const SETTINGS_FETCH_TIMEOUT_MS = 1500;
const SETTINGS_CACHE_TTL_MS = 60_000;

let cachedSettings: { data: Record<string, string>; expiresAt: number } | null = null;
let inFlightSettings: Promise<Record<string, string>> | null = null;

/** Public, read-only Supabase client with a bounded timeout so unreachable DBs never stall SSR. */
function createSettingsClient() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const timeoutSignal =
          typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
            ? AbortSignal.timeout(SETTINGS_FETCH_TIMEOUT_MS)
            : undefined;
        const signal =
          init?.signal && timeoutSignal && typeof AbortSignal.any === "function"
            ? AbortSignal.any([init.signal, timeoutSignal])
            : (init?.signal ?? timeoutSignal);
        return fetch(input, { ...init, signal });
      },
    },
  });
}

async function fetchPublicSiteSettings(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedSettings && cachedSettings.expiresAt > now) {
    return cachedSettings.data;
  }

  if (inFlightSettings) {
    return inFlightSettings;
  }

  inFlightSettings = (async () => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const supabase = createSettingsClient();
      if (!supabase) {
        return cachedSettings?.data ?? ({} as Record<string, string>);
      }
      const queryPromise = supabase
        .from("site_settings")
        .select("key,value")
        .eq("is_public", true)
        .in("key", [...PUBLIC_SETTINGS_ALLOWLIST]);
      const guardedQuery = Promise.resolve(queryPromise);
      guardedQuery.catch(() => {});
      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`site_settings fetch timed out after ${SETTINGS_FETCH_TIMEOUT_MS}ms`)),
          SETTINGS_FETCH_TIMEOUT_MS,
        );
      });
      const { data, error } = await Promise.race([guardedQuery, timeoutPromise]);
      if (error) {
        console.error("[getSiteSettings]", error);
        return cachedSettings?.data ?? ({} as Record<string, string>);
      }
      const map: Record<string, string> = {};
      for (const row of data ?? []) {
        if (typeof row.value === "string") map[row.key] = row.value;
      }
      cachedSettings = { data: map, expiresAt: Date.now() + SETTINGS_CACHE_TTL_MS };
      return map;
    } catch (err) {
      console.error("[getSiteSettings] unexpected error", err);
      return cachedSettings?.data ?? ({} as Record<string, string>);
    } finally {
      if (timer) clearTimeout(timer);
      inFlightSettings = null;
    }
  })();

  return inFlightSettings;
}

/** Fetch public site settings (owner image, contact info, etc.) as a key/value map. */
export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  return fetchPublicSiteSettings();
});

/* ------------------------------------------------------------------ */
/* Public product catalogue (/products and /products/$slug)           */
/* ------------------------------------------------------------------ */

/**
 * The public site reads the `public_products` database view, never the
 * `products` table. The view only contains active products and only
 * public-safe columns (no cost price, supplier, stock, warehouse or selling
 * price), so even a bug here cannot leak them. See
 * supabase/migrations/20261207100000_public_products_view.sql.
 */
const CARD_COLUMNS =
  "id,name,slug,short_description,description,category_id,image_url,is_featured,created_at";
const DETAIL_COLUMNS =
  "id,name,slug,short_description,description,category_id,image_url,gallery,tags,is_featured,sku,product_code,brand,material,grade,dimensions,thickness,weight,color,applications,seo_title,meta_description,og_image_url,created_at,updated_at";

export type ProductCardData = {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  category_id: string | null;
  image_url: string | null;
  is_featured: boolean;
  created_at: string;
};

export type ProductDetailData = ProductCardData & {
  gallery: string[];
  tags: string[];
  sku: string | null;
  product_code: string | null;
  brand: string | null;
  material: string | null;
  grade: string | null;
  dimensions: string | null;
  thickness: string | null;
  weight: string | null;
  color: string | null;
  applications: string[];
  seo_title: string | null;
  meta_description: string | null;
  og_image_url: string | null;
  updated_at: string;
};

const listSchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(100).optional(),
  sort: z.enum(["featured", "newest", "name-asc", "name-desc"]).default("featured"),
  page: z.number().int().min(1).max(500).default(1),
});

/** Strip characters that have a meaning inside a PostgREST `or(...)` filter. */
function cleanTerm(raw: string): string {
  return raw
    .replace(/[,()*"\\%]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * One page of the public catalogue plus the category list (with product
 * counts). Search, category and sort are applied in the database, and only the
 * requested page is transferred.
 */
export const getProducts = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => listSchema.parse(data ?? {}))
  .handler(async ({ data }) => {
    const supabase = createPublicClient();
    if (!supabase) {
      return {
        products: [] as ProductCardData[],
        categories: [] as CatalogCategory[],
        counts: {} as Record<string, number>,
        totalActive: 0,
        total: 0,
        page: 1,
        pageSize: CATALOG_PAGE_SIZE,
        totalPages: 1,
        activeCategoryId: null,
      };
    }

    const [categoriesRes, countsRes] = await Promise.all([
      supabase
        .from("categories")
        .select("id,name,slug,description,sort_order")
        .order("sort_order", { ascending: true }),
      supabase.from("public_products").select("category_id").limit(5000),
    ]);
    if (categoriesRes.error) {
      console.error("[getProducts] categories", categoriesRes.error);
      throw new Error("The product categories could not be loaded.");
    }
    if (countsRes.error) {
      console.error("[getProducts] counts", countsRes.error);
      throw new Error("The product catalogue could not be loaded.");
    }
    const categories = (categoriesRes.data ?? []) as CatalogCategory[];

    const counts: Record<string, number> = {};
    for (const row of countsRes.data ?? []) {
      if (row.category_id) counts[row.category_id] = (counts[row.category_id] ?? 0) + 1;
    }
    const totalActive = countsRes.data?.length ?? 0;

    const activeCategory = data.category
      ? (categories.find((c) => c.slug === data.category) ?? null)
      : null;

    const term = cleanTerm(data.q ?? "");
    const words = term ? term.split(" ").slice(0, 5) : [];

    const run = async (page: number) => {
      let query = supabase
        .from("public_products")
        .select(CARD_COLUMNS, { count: "exact" });

      if (activeCategory) query = query.eq("category_id", activeCategory.id);

      // Every word must match somewhere: name, descriptions, identifiers,
      // category name or an exact tag.
      for (const word of words) {
        const like = `*${word}*`;
        const parts = [
          `name.ilike.${like}`,
          `description.ilike.${like}`,
          `short_description.ilike.${like}`,
          `sku.ilike.${like}`,
          `product_code.ilike.${like}`,
          `brand.ilike.${like}`,
          `material.ilike.${like}`,
          `grade.ilike.${like}`,
        ];
        const matchingCats = categories
          .filter((c) => c.name.toLowerCase().includes(word.toLowerCase()))
          .map((c) => c.id);
        if (matchingCats.length) parts.push(`category_id.in.(${matchingCats.join(",")})`);
        if (/^[\w-]+$/.test(word)) {
          parts.push(`tags.cs.{${word}}`);
          if (word.toLowerCase() !== word) parts.push(`tags.cs.{${word.toLowerCase()}}`);
        }
        query = query.or(parts.join(","));
      }

      switch (data.sort) {
        case "name-asc":
          query = query.order("name", { ascending: true });
          break;
        case "name-desc":
          query = query.order("name", { ascending: false });
          break;
        case "newest":
          query = query.order("created_at", { ascending: false });
          break;
        default:
          query = query
            .order("is_featured", { ascending: false })
            .order("created_at", { ascending: true });
      }

      const from = (page - 1) * CATALOG_PAGE_SIZE;
      return query.range(from, from + CATALOG_PAGE_SIZE - 1);
    };

    let page = data.page;
    let res = await run(page);
    // A page number past the end (e.g. from an old link) falls back to page 1,
    // whether the database reports it as an error or as an empty page.
    if (page > 1 && (res.error?.code === "PGRST103" || (!res.error && !res.data?.length))) {
      page = 1;
      res = await run(page);
    }
    if (res.error) {
      console.error("[getProducts] products", res.error);
      throw new Error("The product catalogue could not be loaded.");
    }

    const total = res.count ?? res.data?.length ?? 0;
    return {
      products: (res.data ?? []) as unknown as ProductCardData[],
      categories,
      counts,
      totalActive,
      total,
      page,
      pageSize: CATALOG_PAGE_SIZE,
      totalPages: Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE)),
      activeCategoryId: activeCategory?.id ?? null,
    };
  });

/** A single active product by slug, with its category and related products. */
export const getProductBySlug = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) =>
    z.object({ slug: z.string().trim().min(1).max(200) }).parse(data),
  )
  .handler(async ({ data }) => {
    const supabase = createPublicClient();
    if (!supabase) return null;

    const productRes = await supabase
      .from("public_products")
      .select(DETAIL_COLUMNS)
      .eq("slug", data.slug)
      .maybeSingle();
    if (productRes.error) {
      console.error("[getProductBySlug] product", productRes.error);
      throw new Error("This product could not be loaded.");
    }
    if (!productRes.data) return null;
    const product = productRes.data as unknown as ProductDetailData;

    let category: CatalogCategory | null = null;
    let related: ProductCardData[] = [];

    if (product.category_id) {
      const [catRes, relatedRes] = await Promise.all([
        supabase
          .from("categories")
          .select("id,name,slug,description,sort_order")
          .eq("id", product.category_id)
          .maybeSingle(),
        supabase
          .from("public_products")
          .select(CARD_COLUMNS)
          .eq("category_id", product.category_id)
          .neq("id", product.id)
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: true })
          .limit(4),
      ]);
      if (catRes.error) console.error("[getProductBySlug] category", catRes.error);
      if (relatedRes.error) console.error("[getProductBySlug] related", relatedRes.error);
      category = (catRes.data as CatalogCategory | null) ?? null;
      related = (relatedRes.data ?? []) as unknown as ProductCardData[];
    }

    return { product, category, related };
  });

/** Slugs of all active products, for the sitemap. */
export const getProductSlugs = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicClient();
  if (!supabase) return [] as { slug: string; updated_at: string }[];
  const { data, error } = await supabase
    .from("public_products")
    .select("slug,updated_at")
    .limit(5000);
  if (error) {
    console.error("[getProductSlugs]", error);
    return [] as { slug: string; updated_at: string }[];
  }
  return (data ?? []) as { slug: string; updated_at: string }[];
});
