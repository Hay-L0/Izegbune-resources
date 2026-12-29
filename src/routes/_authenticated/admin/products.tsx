import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Eye,
  FolderTree,
  ImagePlus,
  Package,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { resolvePresetProductImage } from "@/lib/preset-product-images";
import { formatDate, logActivity, toneClass } from "@/lib/admin-ui";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/admin/AdminShell";
import {
  EMPTY_PRODUCT,
  PRODUCT_STATUS_LABELS,
  PRODUCT_STATUS_TONE,
  type CategoryOption,
  type ProductRecord,
  type ProductStatus,
} from "@/components/admin/products/product-types";
import { ProductEditorDialog } from "@/components/admin/products/ProductEditorDialog";
import { ProductPreviewDialog } from "@/components/admin/products/ProductPreviewDialog";
import { ProductImage } from "@/components/site/ProductImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type SortOption = "newest" | "name_asc" | "name_desc" | "stock_low" | "updated_desc";

export type ProductsSearch = {
  q?: string;
  category?: string;
  status?: string;
  featured?: string;
  sort?: SortOption;
  page?: number;
};

const VALID_SORTS = new Set<SortOption>([
  "newest",
  "name_asc",
  "name_desc",
  "stock_low",
  "updated_desc",
]);

const PAGE_SIZE = 12;

export const Route = createFileRoute("/_authenticated/admin/products")({
  validateSearch: (search: Record<string, unknown>): ProductsSearch => {
    const rawPage = Number(search.page);
    const rawSort = typeof search.sort === "string" ? search.sort : undefined;
    return {
      q: typeof search.q === "string" && search.q ? search.q : undefined,
      category: typeof search.category === "string" && search.category ? search.category : undefined,
      status: typeof search.status === "string" && search.status ? search.status : undefined,
      featured: search.featured === "1" ? "1" : undefined,
      sort: rawSort && VALID_SORTS.has(rawSort as SortOption) ? (rawSort as SortOption) : undefined,
      page: Number.isFinite(rawPage) && rawPage > 1 ? Math.trunc(rawPage) : undefined,
    };
  },
  component: ProductsAdmin,
});

const PRODUCT_SELECT =
  "id,name,slug,short_description,description,category_id,sku,product_code,brand,material,grade,dimensions,thickness,weight,color,applications,tags,price,stock_quantity,low_stock_threshold,status,image_url,gallery,is_featured,seo_title,meta_description,og_image_url,created_at,updated_at";

function ProductsAdmin() {
  const qc = useQueryClient();
  const router = useRouter();
  const navigate = useNavigate({ from: Route.fullPath });
  const searchParams = Route.useSearch();
  const shouldReduceMotion = useReducedMotion();

  const [editing, setEditing] = useState<ProductRecord | null>(null);
  const [previewing, setPreviewing] = useState<ProductRecord | null>(null);
  const [deleting, setDeleting] = useState<ProductRecord | null>(null);
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const queryText = searchParams.q ?? "";
  const categoryFilter = searchParams.category ?? "all";
  const statusFilter = searchParams.status ?? "all";
  const featuredOnly = searchParams.featured === "1";
  const sortBy: SortOption = searchParams.sort ?? "newest";
  const currentPage = searchParams.page ?? 1;

  function updateSearch(patch: Partial<ProductsSearch>, resetPage = true) {
    navigate({
      replace: true,
      search: (prev) => {
        const next: ProductsSearch = {
          ...prev,
          ...patch,
          page: resetPage ? undefined : patch.page ?? prev.page,
        };
        if (!next.q) delete next.q;
        if (!next.category || next.category === "all") delete next.category;
        if (!next.status || next.status === "all") delete next.status;
        if (next.featured !== "1") delete next.featured;
        if (!next.sort || next.sort === "newest") delete next.sort;
        if (!next.page || next.page <= 1) delete next.page;
        return next;
      },
    });
  }

  function clearFilters() {
    navigate({ replace: true, search: {} });
  }

  const { data: categories = [] } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id,name,slug")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as CategoryOption[];
    },
  });

  const {
    data: products = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin-products"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_SELECT)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []).map((row) => ({
        ...row,
        applications: row.applications ?? [],
        tags: row.tags ?? [],
        gallery: row.gallery ?? [],
      })) as ProductRecord[];
    },
  });

  const categoryMap = useMemo(() => {
    const map = new Map<string, CategoryOption>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const stats = useMemo(() => {
    let active = 0;
    let featured = 0;
    let draftsOrArchived = 0;
    let lowOrOut = 0;

    for (const p of products) {
      if (p.status === "active") active++;
      if (p.is_featured) featured++;
      if (p.status === "draft" || p.status === "archived") draftsOrArchived++;
      if (p.status === "out_of_stock" || p.stock_quantity <= p.low_stock_threshold) {
        lowOrOut++;
      }
    }

    return {
      total: products.length,
      active,
      featured,
      draftsOrArchived,
      lowOrOut,
    };
  }, [products]);

  const filteredAndSorted = useMemo(() => {
    let rows = products;

    if (categoryFilter === "uncategorised") {
      rows = rows.filter((p) => !p.category_id);
    } else if (categoryFilter !== "all") {
      rows = rows.filter((p) => p.category_id === categoryFilter);
    }

    if (statusFilter !== "all") {
      rows = rows.filter((p) => p.status === statusFilter);
    }

    if (featuredOnly) {
      rows = rows.filter((p) => p.is_featured);
    }

    const q = queryText.trim().toLowerCase();
    if (q) {
      rows = rows.filter((p) => {
        const catName = p.category_id ? categoryMap.get(p.category_id)?.name : "";
        const haystacks = [
          p.name,
          p.sku,
          p.product_code,
          p.slug,
          p.brand,
          p.material,
          p.grade,
          catName,
          ...(p.tags ?? []),
        ];
        return haystacks.some((val) => val && val.toLowerCase().includes(q));
      });
    }

    const sorted = [...rows];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "name_asc":
          return a.name.localeCompare(b.name);
        case "name_desc":
          return b.name.localeCompare(a.name);
        case "stock_low":
          return a.stock_quantity - b.stock_quantity || a.name.localeCompare(b.name);
        case "updated_desc": {
          const timeA = Date.parse(a.updated_at || a.created_at || "") || 0;
          const timeB = Date.parse(b.updated_at || b.created_at || "") || 0;
          return timeB - timeA;
        }
        case "newest":
        default: {
          const timeA = Date.parse(a.created_at || "") || 0;
          const timeB = Date.parse(b.created_at || "") || 0;
          return timeB - timeA;
        }
      }
    });

    return sorted;
  }, [products, categoryFilter, statusFilter, featuredOnly, queryText, sortBy, categoryMap]);

  const totalCount = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const paginatedRows = filteredAndSorted.slice(pageStart, pageStart + PAGE_SIZE);

  const hasActiveFilters =
    Boolean(queryText.trim()) ||
    categoryFilter !== "all" ||
    statusFilter !== "all" ||
    featuredOnly;

  const activeFilterCount =
    (categoryFilter !== "all" ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0) +
    (featuredOnly ? 1 : 0);

  async function handleQuickStatusChange(product: ProductRecord, nextStatus: ProductStatus) {
    if (product.status === nextStatus) return;
    setBusyIds((prev) => ({ ...prev, [product.id]: true }));
    const { error } = await supabase
      .from("products")
      .update({ status: nextStatus })
      .eq("id", product.id);
    setBusyIds((prev) => ({ ...prev, [product.id]: false }));

    if (error) {
      toast.error(error.message);
      return;
    }

    logActivity({
      action: "product_status_changed",
      entityType: "product",
      entityId: product.id,
      description: `Changed "${product.name}" status to ${PRODUCT_STATUS_LABELS[nextStatus]}`,
    });
    toast.success(`Status updated to ${PRODUCT_STATUS_LABELS[nextStatus]}`);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    await router.invalidate();
  }

  async function handleToggleFeatured(product: ProductRecord) {
    const nextValue = !product.is_featured;
    setBusyIds((prev) => ({ ...prev, [product.id]: true }));
    const { error } = await supabase
      .from("products")
      .update({ is_featured: nextValue })
      .eq("id", product.id);
    setBusyIds((prev) => ({ ...prev, [product.id]: false }));

    if (error) {
      toast.error(error.message);
      return;
    }

    logActivity({
      action: "product_featured_toggled",
      entityType: "product",
      entityId: product.id,
      description: `${nextValue ? "Featured" : "Unfeatured"} product: ${product.name}`,
    });
    toast.success(nextValue ? "Added to featured showcase" : "Removed from featured showcase");
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    await router.invalidate();
  }

  async function handleDelete(product: ProductRecord) {
    const { error } = await supabase.from("products").delete().eq("id", product.id);
    if (error) {
      toast.error(error.message);
      return;
    }

    logActivity({
      action: "product_deleted",
      entityType: "product",
      entityId: product.id,
      description: `Deleted product: ${product.name}`,
    });
    toast.success(`Deleted “${product.name}”`);
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    qc.invalidateQueries({ queryKey: ["admin-categories-full"] });
    await router.invalidate();
    setDeleting(null);
  }

  const statTiles = [
    {
      label: "Total Catalogue",
      value: stats.total,
      hint: "All records",
      active: !hasActiveFilters,
      onClick: clearFilters,
    },
    {
      label: "Active Storefront",
      value: stats.active,
      hint: "Published online",
      active: statusFilter === "active",
      onClick: () =>
        updateSearch({ status: statusFilter === "active" ? "all" : "active" }),
    },
    {
      label: "Featured Items",
      value: stats.featured,
      hint: "Homepage spotlight",
      active: featuredOnly,
      onClick: () =>
        updateSearch({ featured: featuredOnly ? undefined : "1" }),
    },
    {
      label: "Draft / Archived",
      value: stats.draftsOrArchived,
      hint: "Hidden from buyers",
      active: statusFilter === "draft",
      onClick: () =>
        updateSearch({ status: statusFilter === "draft" ? "all" : "draft" }),
    },
    {
      label: "Low / Out of Stock",
      value: stats.lowOrOut,
      hint: "Below threshold",
      danger: stats.lowOrOut > 0,
      active: statusFilter === "out_of_stock",
      onClick: () =>
        updateSearch({
          status: statusFilter === "out_of_stock" ? "all" : "out_of_stock",
        }),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products Catalogue"
        description="Manage structural materials, technical specifications, multi-image galleries, and storefront visibility."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" className="h-9">
              <Link to="/admin/categories">
                <FolderTree className="size-4 text-brand-steel" aria-hidden />
                <span>Manage Categories</span>
              </Link>
            </Button>
            <Button
              onClick={() => setEditing({ ...EMPTY_PRODUCT })}
              className="h-9 bg-brand-cta hover:bg-brand-cta-hover"
            >
              <Plus className="size-4" aria-hidden />
              <span>Add Product</span>
            </Button>
          </div>
        }
      />

      {/* Catalogue Operations Stats Strip */}
      <section aria-label="Catalogue metrics" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statTiles.map((tile) => (
          <button
            key={tile.label}
            type="button"
            onClick={tile.onClick}
            className={cn(
              "group flex cursor-pointer flex-col justify-between rounded-md border bg-surface px-4 py-3 text-left transition-colors",
              tile.active
                ? "border-brand-steel bg-surface-sunken/70 ring-1 ring-brand-steel/30"
                : "border-border hover:border-border-strong hover:bg-surface-sunken/40",
            )}
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {tile.label}
            </span>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              {isLoading ? (
                <Skeleton className="h-7 w-12" />
              ) : (
                <span
                  className={cn(
                    "font-display text-2xl font-extrabold tracking-tight tabular-nums",
                    tile.danger ? "text-destructive" : "text-primary",
                  )}
                >
                  {tile.value}
                </span>
              )}
              <span className="text-[11px] text-muted-foreground group-hover:text-foreground">
                {tile.hint}
              </span>
            </div>
          </button>
        ))}
      </section>

      {/* Search, Filter & Sort Studio Toolbar */}
      <section className="rounded-lg border border-border bg-surface p-3.5 sm:p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              placeholder="Search name, SKU, product code, material, brand, or tag…"
              value={queryText}
              onChange={(e) => updateSearch({ q: e.target.value })}
              className="h-10 bg-background pl-9 pr-9"
              aria-label="Search products"
            />
            {queryText && (
              <button
                type="button"
                onClick={() => updateSearch({ q: undefined })}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Desktop Controls */}
          <div className="hidden flex-wrap items-center gap-2 md:flex">
            <Select
              value={categoryFilter}
              onValueChange={(v) => updateSearch({ category: v })}
            >
              <SelectTrigger className="h-10 w-44 bg-background" aria-label="Filter by category">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                <SelectItem value="uncategorised">Uncategorised</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={statusFilter}
              onValueChange={(v) => updateSearch({ status: v })}
            >
              <SelectTrigger className="h-10 w-40 bg-background" aria-label="Filter by status">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="out_of_stock">Out of stock</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant={featuredOnly ? "default" : "outline"}
              onClick={() =>
                updateSearch({ featured: featuredOnly ? undefined : "1" })
              }
              aria-pressed={featuredOnly}
              className={cn(
                "h-10 gap-1.5",
                featuredOnly && "bg-primary text-primary-foreground",
              )}
            >
              <Star
                className={cn(
                  "size-3.5",
                  featuredOnly ? "fill-gold text-gold" : "text-muted-foreground",
                )}
                aria-hidden
              />
              <span>Featured</span>
            </Button>

            <Select
              value={sortBy}
              onValueChange={(v) => updateSearch({ sort: v as SortOption })}
            >
              <SelectTrigger className="h-10 w-44 bg-background" aria-label="Sort products">
                <ArrowDownUp className="mr-1.5 size-3.5 text-muted-foreground" aria-hidden />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="name_asc">Name (A–Z)</SelectItem>
                <SelectItem value="name_desc">Name (Z–A)</SelectItem>
                <SelectItem value="stock_low">Lowest stock</SelectItem>
                <SelectItem value="updated_desc">Recently updated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Mobile Filter Sheet Trigger */}
          <div className="flex items-center gap-2 md:hidden">
            <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="h-10 flex-1 justify-between">
                  <span className="flex items-center gap-2">
                    <SlidersHorizontal className="size-4 text-brand-steel" aria-hidden />
                    <span>Filters &amp; Sort</span>
                  </span>
                  {activeFilterCount > 0 && (
                    <span className="rounded bg-primary px-1.5 py-0.5 font-mono text-[11px] font-semibold text-primary-foreground tabular-nums">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex flex-col">
                <SheetHeader>
                  <SheetTitle>Filter &amp; Sort Catalogue</SheetTitle>
                  <SheetDescription>
                    Narrow down products by category, status, or featured placement.
                  </SheetDescription>
                </SheetHeader>

                <div className="mt-6 flex-1 space-y-5">
                  <div className="grid gap-1.5">
                    <Label>Category</Label>
                    <Select
                      value={categoryFilter}
                      onValueChange={(v) => updateSearch({ category: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All categories</SelectItem>
                        <SelectItem value="uncategorised">Uncategorised</SelectItem>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-1.5">
                    <Label>Publication Status</Label>
                    <Select
                      value={statusFilter}
                      onValueChange={(v) => updateSearch({ status: v })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All statuses</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="out_of_stock">Out of stock</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-1.5">
                    <Label>Sort Order</Label>
                    <Select
                      value={sortBy}
                      onValueChange={(v) => updateSearch({ sort: v as SortOption })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">Newest first</SelectItem>
                        <SelectItem value="name_asc">Name (A–Z)</SelectItem>
                        <SelectItem value="name_desc">Name (Z–A)</SelectItem>
                        <SelectItem value="stock_low">Lowest stock</SelectItem>
                        <SelectItem value="updated_desc">Recently updated</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    type="button"
                    variant={featuredOnly ? "default" : "outline"}
                    onClick={() =>
                      updateSearch({ featured: featuredOnly ? undefined : "1" })
                    }
                    className="w-full justify-start gap-2"
                  >
                    <Star
                      className={cn(
                        "size-4",
                        featuredOnly ? "fill-gold text-gold" : "text-muted-foreground",
                      )}
                      aria-hidden
                    />
                    <span>Show Featured Items Only</span>
                  </Button>
                </div>

                <SheetFooter className="mt-6 gap-2 border-t border-border pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      clearFilters();
                      setMobileFiltersOpen(false);
                    }}
                  >
                    Reset all
                  </Button>
                  <Button onClick={() => setMobileFiltersOpen(false)}>Apply</Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Active Filter Chips & Summary Line */}
        {(hasActiveFilters || !isLoading) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-muted-foreground tabular-nums">
                {totalCount === 0
                  ? "0 products"
                  : `Showing ${pageStart + 1}–${Math.min(pageStart + PAGE_SIZE, totalCount)} of ${totalCount}`}
              </span>

              {queryText.trim() && (
                <button
                  type="button"
                  onClick={() => updateSearch({ q: undefined })}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-border bg-surface-sunken px-2 py-0.5 font-medium text-foreground hover:border-border-strong"
                >
                  <span>Search: “{queryText.trim()}”</span>
                  <X className="size-3 text-muted-foreground" aria-hidden />
                </button>
              )}

              {categoryFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => updateSearch({ category: undefined })}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-border bg-surface-sunken px-2 py-0.5 font-medium text-foreground hover:border-border-strong"
                >
                  <span>
                    Category:{" "}
                    {categoryFilter === "uncategorised"
                      ? "Uncategorised"
                      : categoryMap.get(categoryFilter)?.name ?? "Selected"}
                  </span>
                  <X className="size-3 text-muted-foreground" aria-hidden />
                </button>
              )}

              {statusFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => updateSearch({ status: undefined })}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-border bg-surface-sunken px-2 py-0.5 font-medium text-foreground hover:border-border-strong"
                >
                  <span>
                    Status: {PRODUCT_STATUS_LABELS[statusFilter as ProductStatus] ?? statusFilter}
                  </span>
                  <X className="size-3 text-muted-foreground" aria-hidden />
                </button>
              )}

              {featuredOnly && (
                <button
                  type="button"
                  onClick={() => updateSearch({ featured: undefined })}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-border bg-surface-sunken px-2 py-0.5 font-medium text-foreground hover:border-border-strong"
                >
                  <span>Featured only</span>
                  <X className="size-3 text-muted-foreground" aria-hidden />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="cursor-pointer font-semibold text-brand-steel hover:text-brand hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </section>

      {/* Main Products View */}
      {isError ? (
        <ErrorState
          title="Could not load products"
          description={
            error instanceof Error ? error.message : "Failed to load product catalogue."
          }
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop / Tablet Industrial Table */}
          <div className="hidden overflow-hidden rounded-lg border border-border bg-surface md:block">
            <Table className="min-w-[820px]">
              <TableHeader>
                <TableRow className="bg-surface-sunken/70 hover:bg-surface-sunken/70">
                  <TableHead className="w-[34%]">Product &amp; Identifier</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Availability</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Featured</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading &&
                  Array.from({ length: 6 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell colSpan={7}>
                        <Skeleton className="h-11 w-full" />
                      </TableCell>
                    </TableRow>
                  ))}

                {!isLoading &&
                  paginatedRows.map((p, index) => {
                    const category = p.category_id ? categoryMap.get(p.category_id) : undefined;
                    const isLowStock =
                      p.status === "out_of_stock" ||
                      p.stock_quantity <= p.low_stock_threshold;
                    const isBusy = Boolean(busyIds[p.id]);
                    const identifier = [p.product_code, p.sku].filter(Boolean).join(" · ");

                    return (
                      <motion.tr
                        key={p.id}
                        initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.18,
                          delay: shouldReduceMotion ? 0 : Math.min(index * 0.02, 0.16),
                        }}
                        className="border-b border-border transition-colors last:border-b-0 hover:bg-surface-sunken/40"
                      >
                        <TableCell className="py-3">
                          <div className="flex items-center gap-3.5">
                            <button
                              type="button"
                              onClick={() => setPreviewing(p)}
                              aria-label={`Preview ${p.name}`}
                              className="size-12 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border bg-white transition-transform hover:scale-[1.03]"
                            >
                              {resolvePresetProductImage(p.image_url, p.slug) ? (
                                <ProductImage
                                  src={p.image_url}
                                  fallbackSlug={p.slug}
                                  alt={p.name}
                                />
                              ) : (
                                <div className="flex size-full items-center justify-center bg-surface-sunken text-muted-foreground">
                                  <ImagePlus className="size-4" aria-hidden />
                                </div>
                              )}
                            </button>

                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => setEditing(p)}
                                className="block max-w-full cursor-pointer truncate text-left font-display text-sm font-bold text-primary hover:text-brand-steel hover:underline"
                              >
                                {p.name}
                              </button>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                                <span className="font-mono tabular-nums">
                                  {identifier || `/${p.slug}`}
                                </span>
                                {p.gallery.length > 0 && (
                                  <span className="rounded bg-surface-sunken px-1.5 py-px font-mono text-[10px] font-medium text-foreground tabular-nums">
                                    +{p.gallery.length} photo{p.gallery.length === 1 ? "" : "s"}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="py-3">
                          {category ? (
                            <button
                              type="button"
                              onClick={() => updateSearch({ category: category.id })}
                              className="inline-flex cursor-pointer items-center rounded border border-border bg-surface-sunken/70 px-2 py-0.5 text-xs font-medium text-foreground transition-colors hover:border-brand-steel hover:text-brand-steel"
                            >
                              {category.name}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => updateSearch({ category: "uncategorised" })}
                              className="cursor-pointer text-xs text-muted-foreground hover:text-foreground hover:underline"
                            >
                              Uncategorised
                            </button>
                          )}
                        </TableCell>

                        <TableCell className="py-3 tabular-nums">
                          <div className="flex flex-col">
                            <span
                              className={cn(
                                "font-mono text-sm font-semibold",
                                isLowStock ? "text-destructive" : "text-primary",
                              )}
                            >
                              {p.stock_quantity} units
                            </span>
                            {isLowStock && (
                              <span className="text-[11px] font-medium text-destructive">
                                {p.stock_quantity === 0 ? "Out of stock" : `Low (≤${p.low_stock_threshold})`}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        <TableCell className="py-3">
                          <Select
                            value={p.status}
                            disabled={isBusy}
                            onValueChange={(v) =>
                              handleQuickStatusChange(p, v as ProductStatus)
                            }
                          >
                            <SelectTrigger
                              aria-label={`Publication status for ${p.name}`}
                              className={cn(
                                "h-7 w-32 rounded px-2.5 text-xs font-semibold shadow-none",
                                toneClass[PRODUCT_STATUS_TONE[p.status]],
                              )}
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="draft">Draft</SelectItem>
                              <SelectItem value="out_of_stock">Out of stock</SelectItem>
                              <SelectItem value="archived">Archived</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>

                        <TableCell className="py-3 text-center">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            disabled={isBusy}
                            aria-pressed={p.is_featured}
                            aria-label={
                              p.is_featured
                                ? `Remove ${p.name} from featured`
                                : `Mark ${p.name} as featured`
                            }
                            onClick={() => handleToggleFeatured(p)}
                            className="size-8"
                          >
                            <Star
                              className={cn(
                                "size-4 transition-colors",
                                p.is_featured
                                  ? "fill-gold text-gold"
                                  : "text-muted-foreground hover:text-foreground",
                              )}
                            />
                          </Button>
                        </TableCell>

                        <TableCell className="py-3 font-mono text-xs text-muted-foreground tabular-nums">
                          {formatDate(p.updated_at || p.created_at)}
                        </TableCell>

                        <TableCell className="py-3">
                          <div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => setPreviewing(p)}
                              aria-label={`Preview ${p.name}`}
                              title="Storefront Preview"
                            >
                              <Eye className="size-4 text-brand-steel" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => setEditing(p)}
                              aria-label={`Edit ${p.name}`}
                              title="Edit Product"
                            >
                              <Pencil className="size-4" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => setDeleting(p)}
                              aria-label={`Delete ${p.name}`}
                              title="Delete Product"
                            >
                              <Trash2 className="size-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    );
                  })}

                {!isLoading && paginatedRows.length === 0 && (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={7} className="p-8">
                      <EmptyState
                        icon={Package}
                        title={
                          products.length ? "No products match these filters" : "Catalogue is empty"
                        }
                        description={
                          products.length
                            ? "Try adjusting your search query, category filter, or status filter."
                            : "Create your first industrial steel or building material listing."
                        }
                        action={
                          products.length ? (
                            <Button variant="outline" onClick={clearFilters}>
                              Clear filters
                            </Button>
                          ) : (
                            <Button
                              onClick={() => setEditing({ ...EMPTY_PRODUCT })}
                              className="bg-brand-cta hover:bg-brand-cta-hover"
                            >
                              <Plus className="size-4" aria-hidden />
                              <span>Add First Product</span>
                            </Button>
                          )
                        }
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Stacked Operations Cards */}
          <div className="space-y-3 md:hidden">
            {isLoading &&
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-lg border border-border bg-surface p-4">
                  <Skeleton className="h-20 w-full" />
                </div>
              ))}

            {!isLoading &&
              paginatedRows.map((p) => {
                const category = p.category_id ? categoryMap.get(p.category_id) : undefined;
                const isLowStock =
                  p.status === "out_of_stock" ||
                  p.stock_quantity <= p.low_stock_threshold;
                const isBusy = Boolean(busyIds[p.id]);

                return (
                  <article
                    key={p.id}
                    className="rounded-lg border border-border bg-surface p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="size-16 shrink-0 overflow-hidden rounded-md border border-border bg-white">
                        {resolvePresetProductImage(p.image_url, p.slug) ? (
                          <ProductImage src={p.image_url} fallbackSlug={p.slug} alt={p.name} />
                        ) : (
                          <div className="flex size-full items-center justify-center bg-surface-sunken text-muted-foreground">
                            <ImagePlus className="size-5" aria-hidden />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-bold leading-snug text-primary">
                            {p.name}
                          </h3>
                          <button
                            type="button"
                            disabled={isBusy}
                            aria-pressed={p.is_featured}
                            aria-label="Toggle featured"
                            onClick={() => handleToggleFeatured(p)}
                            className="shrink-0 cursor-pointer p-1"
                          >
                            <Star
                              className={cn(
                                "size-4",
                                p.is_featured
                                  ? "fill-gold text-gold"
                                  : "text-muted-foreground",
                              )}
                            />
                          </button>
                        </div>

                        <p className="mt-0.5 font-mono text-xs text-muted-foreground tabular-nums">
                          {p.product_code || p.sku || `/${p.slug}`}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded border border-border bg-surface-sunken px-2 py-0.5 font-medium text-foreground">
                            {category?.name || "Uncategorised"}
                          </span>
                          <span
                            className={cn(
                              "font-mono font-semibold tabular-nums",
                              isLowStock ? "text-destructive" : "text-foreground",
                            )}
                          >
                            {p.stock_quantity} units
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                      <Select
                        value={p.status}
                        disabled={isBusy}
                        onValueChange={(v) =>
                          handleQuickStatusChange(p, v as ProductStatus)
                        }
                      >
                        <SelectTrigger
                          aria-label={`Status for ${p.name}`}
                          className={cn(
                            "h-9 w-36 rounded px-2.5 text-xs font-semibold shadow-none",
                            toneClass[PRODUCT_STATUS_TONE[p.status]],
                          )}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="out_of_stock">Out of stock</SelectItem>
                          <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                      </Select>

                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setPreviewing(p)}
                          className="min-h-[40px] px-2.5"
                          aria-label={`Preview ${p.name}`}
                        >
                          <Eye className="size-4 text-brand-steel" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditing(p)}
                          className="min-h-[40px] px-2.5"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleting(p)}
                          className="min-h-[40px] px-2.5 text-destructive hover:text-destructive"
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })}

            {!isLoading && paginatedRows.length === 0 && (
              <div className="rounded-lg border border-border bg-surface p-6">
                <EmptyState
                  icon={Package}
                  title={
                    products.length ? "No products match these filters" : "Catalogue is empty"
                  }
                  description={
                    products.length
                      ? "Adjust your search or active filters."
                      : "Create your first steel or building material listing."
                  }
                  action={
                    products.length ? (
                      <Button variant="outline" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    ) : (
                      <Button
                        onClick={() => setEditing({ ...EMPTY_PRODUCT })}
                        className="bg-brand-cta hover:bg-brand-cta-hover"
                      >
                        <Plus className="size-4" aria-hidden />
                        <span>Add Product</span>
                      </Button>
                    )
                  }
                />
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {!isLoading && totalPages > 1 && (
            <nav
              aria-label="Product catalogue pagination"
              className="flex flex-col items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 sm:flex-row"
            >
              <p className="font-mono text-xs text-muted-foreground tabular-nums">
                Page {safePage} of {totalPages} · {totalCount} matching item
                {totalCount === 1 ? "" : "s"}
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => updateSearch({ page: safePage - 1 }, false)}
                >
                  <ChevronLeft className="size-4" aria-hidden />
                  <span>Previous</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => updateSearch({ page: safePage + 1 }, false)}
                >
                  <span>Next</span>
                  <ChevronRight className="size-4" aria-hidden />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}

      {/* Structured 4-Section Product Studio Editor */}
      {editing && (
        <ProductEditorDialog
          product={editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            qc.invalidateQueries({ queryKey: ["admin-products"] });
            qc.invalidateQueries({ queryKey: ["admin-categories-full"] });
            void router.invalidate();
            setEditing(null);
          }}
          onPreviewDraft={(draft) => setPreviewing(draft)}
        />
      )}

      {/* Storefront-Faithful Product Preview */}
      {previewing && (
        <ProductPreviewDialog
          product={previewing}
          categoryName={
            previewing.category_id ? categoryMap.get(previewing.category_id)?.name : null
          }
          onClose={() => setPreviewing(null)}
          onEdit={
            editing
              ? () => setPreviewing(null)
              : () => {
                  const target = previewing;
                  setPreviewing(null);
                  setEditing(target);
                }
          }
        />
      )}

      {/* Destructive Delete Confirmation */}
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete catalogue product?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove “{deleting?.name}” from the product catalogue. Any
              uploaded media stays in storage unless removed separately. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleting && handleDelete(deleting)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}