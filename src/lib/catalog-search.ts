import { z } from "zod";

/** How many products the catalogue shows per page. */
export const CATALOG_PAGE_SIZE = 12;

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured first" },
  { value: "newest", label: "Recently added" },
  { value: "name-asc", label: "Name A to Z" },
  { value: "name-desc", label: "Name Z to A" },
] as const;

export type CatalogSort = (typeof SORT_OPTIONS)[number]["value"];

/**
 * URL search params for /products. Every field is optional so plain links to
 * `/products` stay valid, and bad values fall back to defaults instead of
 * breaking the page.
 */
export const productsSearchSchema = z.object({
  q: z.coerce.string().trim().max(100).optional().catch(undefined),
  category: z.coerce.string().trim().max(100).optional().catch(undefined),
  sort: z.enum(["featured", "newest", "name-asc", "name-desc"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(500).optional().catch(undefined),
});

export type ProductsSearch = z.infer<typeof productsSearchSchema>;
