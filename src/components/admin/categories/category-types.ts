export type CategoryRecord = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
};

export type CategoryLinkedSummary = {
  total: number;
  active: number;
  featured: number;
  samples: { id: string; name: string }[];
};

export const EMPTY_CATEGORY: CategoryRecord = {
  id: "",
  name: "",
  slug: "",
  description: "",
  sort_order: 0,
};

export function slugifyCategory(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
