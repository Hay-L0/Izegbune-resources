import type { Tone } from "@/lib/admin-ui";

export type ProductStatus = "active" | "draft" | "out_of_stock" | "archived";

export type ProductRecord = {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  category_id: string | null;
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
  tags: string[];
  price: number | null;
  stock_quantity: number;
  low_stock_threshold: number;
  status: ProductStatus;
  image_url: string | null;
  gallery: string[];
  is_featured: boolean;
  seo_title: string | null;
  meta_description: string | null;
  og_image_url: string | null;
  created_at?: string;
  updated_at?: string;
};

export type CategoryOption = {
  id: string;
  name: string;
  slug: string;
};

export const EMPTY_PRODUCT: ProductRecord = {
  id: "",
  name: "",
  slug: "",
  short_description: "",
  description: "",
  category_id: null,
  sku: "",
  product_code: "",
  brand: "",
  material: "",
  grade: "",
  dimensions: "",
  thickness: "",
  weight: "",
  color: "",
  applications: [],
  tags: [],
  price: null,
  stock_quantity: 0,
  low_stock_threshold: 10,
  status: "active",
  image_url: null,
  gallery: [],
  is_featured: false,
  seo_title: "",
  meta_description: "",
  og_image_url: null,
};

export function slugifyProduct(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const PRODUCT_STATUS_TONE: Record<ProductStatus, Tone> = {
  active: "success",
  draft: "neutral",
  out_of_stock: "danger",
  archived: "warning",
};

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  active: "Active",
  draft: "Draft",
  out_of_stock: "Out of stock",
  archived: "Archived",
};
