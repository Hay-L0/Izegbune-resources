import { useMemo, useState } from "react";
import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  ArrowUpRight,
  FolderTree,
  Package,
  Pencil,
  Plus,
  Search,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { formatDate, logActivity } from "@/lib/admin-ui";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/admin/AdminShell";
import { CategoryEditorDialog } from "@/components/admin/categories/CategoryEditorDialog";
import {
  EMPTY_CATEGORY,
  type CategoryLinkedSummary,
  type CategoryRecord,
} from "@/components/admin/categories/category-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/ui/states";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

export const Route = createFileRoute("/_authenticated/admin/categories")({
  component: CategoriesAdmin,
});

type CategoryProductLink = {
  id: string;
  name: string;
  status: "active" | "draft" | "out_of_stock" | "archived";
  is_featured: boolean;
  category_id: string | null;
};

type CategorySort = "order" | "name" | "products";

function CategoriesAdmin() {
  const qc = useQueryClient();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<CategorySort>("order");
  const [editing, setEditing] = useState<CategoryRecord | null>(null);
  const [deleting, setDeleting] = useState<CategoryRecord | null>(null);
  const [reorderingId, setReorderingId] = useState<string | null>(null);

  const {
    data: categories = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin-categories-full"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id,name,slug,description,sort_order,created_at,updated_at")
        .order("sort_order")
        .order("name");
      if (error) throw error;
      return (data ?? []) as CategoryRecord[];
    },
  });

  const { data: productLinks = [], isLoading: isLoadingLinks } = useQuery({
    queryKey: ["admin-category-product-links"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id,name,status,is_featured,category_id")
        .order("name");
      if (error) throw error;
      return (data ?? []) as CategoryProductLink[];
    },
  });

  const { linksByCategory, uncategorisedProducts } = useMemo(() => {
    const map = new Map<string, CategoryLinkedSummary>();
    const uncategorised: CategoryProductLink[] = [];

    for (const prod of productLinks) {
      if (!prod.category_id) {
        uncategorised.push(prod);
        continue;
      }

      const current = map.get(prod.category_id) ?? {
        total: 0,
        active: 0,
        featured: 0,
        samples: [],
      };
      current.total += 1;
      if (prod.status === "active") current.active += 1;
      if (prod.is_featured) current.featured += 1;
      if (current.samples.length < 5) {
        current.samples.push({ id: prod.id, name: prod.name });
      }
      map.set(prod.category_id, current);
    }

    return {
      linksByCategory: map,
      uncategorisedProducts: uncategorised,
    };
  }, [productLinks]);

  const metrics = useMemo(() => {
    let populated = 0;
    for (const cat of categories) {
      if ((linksByCategory.get(cat.id)?.total ?? 0) > 0) {
        populated += 1;
      }
    }
    const categorisedCount = productLinks.length - uncategorisedProducts.length;
    return {
      totalCategories: categories.length,
      populatedCategories: populated,
      categorisedProducts: categorisedCount,
      uncategorisedProducts: uncategorisedProducts.length,
    };
  }, [categories, linksByCategory, productLinks.length, uncategorisedProducts.length]);

  const nextSortOrder = useMemo(() => {
    if (!categories.length) return 1;
    const maxOrder = categories.reduce((max, c) => Math.max(max, c.sort_order), 0);
    return maxOrder + 1;
  }, [categories]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = q
      ? categories.filter((c) => {
          const summary = linksByCategory.get(c.id);
          const productNames = summary?.samples.map((s) => s.name) ?? [];
          return [c.name, c.slug, c.description, ...productNames].some(
            (val) => val && val.toLowerCase().includes(q),
          );
        })
      : [...categories];

    rows.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "products") {
        const countA = linksByCategory.get(a.id)?.total ?? 0;
        const countB = linksByCategory.get(b.id)?.total ?? 0;
        return countB - countA || a.sort_order - b.sort_order;
      }
      return a.sort_order - b.sort_order || a.name.localeCompare(b.name);
    });

    return rows;
  }, [categories, search, sortBy, linksByCategory]);

  async function nudgeOrder(category: CategoryRecord, direction: -1 | 1) {
    const ordered = [...categories].sort(
      (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name),
    );
    const index = ordered.findIndex((item) => item.id === category.id);
    const swapIndex = index + direction;
    if (index === -1 || swapIndex < 0 || swapIndex >= ordered.length) return;

    const neighbor = ordered[swapIndex];
    setReorderingId(category.id);

    let nextOrderCurrent = neighbor.sort_order;
    let nextOrderNeighbor = category.sort_order;
    if (nextOrderCurrent === nextOrderNeighbor) {
      nextOrderCurrent = direction === -1 ? Math.max(0, category.sort_order - 1) : category.sort_order + 1;
      nextOrderNeighbor = category.sort_order;
    }

    const [resA, resB] = await Promise.all([
      supabase
        .from("categories")
        .update({ sort_order: nextOrderCurrent })
        .eq("id", category.id),
      supabase
        .from("categories")
        .update({ sort_order: nextOrderNeighbor })
        .eq("id", neighbor.id),
    ]);

    setReorderingId(null);

    if (resA.error || resB.error) {
      toast.error((resA.error ?? resB.error)?.message ?? "Could not reorder category");
      return;
    }

    logActivity({
      action: "category_reordered",
      entityType: "category",
      entityId: category.id,
      description: `Moved "${category.name}" ${direction === -1 ? "up" : "down"} in display order`,
    });

    toast.success("Display order updated");
    qc.invalidateQueries({ queryKey: ["admin-categories-full"] });
    qc.invalidateQueries({ queryKey: ["admin-categories"] });
    await router.invalidate();
  }

  async function removeCategory(cat: CategoryRecord) {
    const linkedCount = linksByCategory.get(cat.id)?.total ?? 0;
    const { error } = await supabase.from("categories").delete().eq("id", cat.id);
    if (error) {
      toast.error(error.message);
      return;
    }

    logActivity({
      action: "category_deleted",
      entityType: "category",
      entityId: cat.id,
      description: `Deleted category "${cat.name}" (${linkedCount} product${linkedCount === 1 ? "" : "s"} uncategorised)`,
    });

    toast.success(
      linkedCount > 0
        ? `Deleted “${cat.name}” · ${linkedCount} product${linkedCount === 1 ? "" : "s"} marked uncategorised`
        : `Deleted “${cat.name}”`,
    );

    qc.invalidateQueries({ queryKey: ["admin-categories-full"] });
    qc.invalidateQueries({ queryKey: ["admin-categories"] });
    qc.invalidateQueries({ queryKey: ["admin-category-product-links"] });
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    await router.invalidate();
    setDeleting(null);
  }

  const deletingSummary = deleting ? linksByCategory.get(deleting.id) : undefined;
  const canNudgeOrder = sortBy === "order" && !search.trim();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Product Categories"
        description="Structure material families, display ordering, and storefront catalogue taxonomy."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" className="h-9">
              <Link to="/admin/products">
                <Package className="size-4 text-brand-steel" aria-hidden />
                <span>Open Products</span>
              </Link>
            </Button>
            <Button
              onClick={() =>
                setEditing({ ...EMPTY_CATEGORY, sort_order: nextSortOrder })
              }
              className="h-9 bg-brand-cta hover:bg-brand-cta-hover"
            >
              <Plus className="size-4" aria-hidden />
              <span>Add Category</span>
            </Button>
          </div>
        }
      />

      {/* Taxonomy Overview Strip */}
      <section aria-label="Category metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-md border border-border bg-surface px-4 py-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Total Categories
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            {isLoading ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <span className="font-display text-2xl font-extrabold text-primary tabular-nums">
                {metrics.totalCategories}
              </span>
            )}
            <span className="text-[11px] text-muted-foreground">Defined groups</span>
          </div>
        </div>

        <div className="rounded-md border border-border bg-surface px-4 py-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Populated Groups
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            {isLoading || isLoadingLinks ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <span className="font-display text-2xl font-extrabold text-primary tabular-nums">
                {metrics.populatedCategories}
              </span>
            )}
            <span className="text-[11px] text-muted-foreground">Have products</span>
          </div>
        </div>

        <div className="rounded-md border border-border bg-surface px-4 py-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Assigned Products
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            {isLoadingLinks ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <span className="font-display text-2xl font-extrabold text-primary tabular-nums">
                {metrics.categorisedProducts}
              </span>
            )}
            <span className="text-[11px] text-muted-foreground">Categorised</span>
          </div>
        </div>

        <Link
          to="/admin/products"
          search={{ category: "uncategorised" }}
          className={cn(
            "group rounded-md border bg-surface px-4 py-3 transition-colors hover:border-brand-steel",
            metrics.uncategorisedProducts > 0
              ? "border-warning-border bg-warning-surface/35"
              : "border-border",
          )}
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Uncategorised Items
          </span>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            {isLoadingLinks ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <span
                className={cn(
                  "font-display text-2xl font-extrabold tabular-nums",
                  metrics.uncategorisedProducts > 0
                    ? "text-warning-foreground"
                    : "text-primary",
                )}
              >
                {metrics.uncategorisedProducts}
              </span>
            )}
            <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-brand-steel group-hover:underline">
              <span>Inspect</span>
              <ArrowUpRight className="size-3" aria-hidden />
            </span>
          </div>
        </Link>
      </section>

      {/* Search & Ordering Bar */}
      <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-3.5 sm:flex-row sm:items-center sm:p-4">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            placeholder="Search categories by name, slug, or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 bg-background pl-9 pr-9"
            aria-label="Search categories"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        <Select
          value={sortBy}
          onValueChange={(v) => setSortBy(v as CategorySort)}
        >
          <SelectTrigger className="h-10 w-full bg-background sm:w-52" aria-label="Sort categories">
            <ArrowDownUp className="mr-1.5 size-3.5 text-muted-foreground" aria-hidden />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="order">Display order</SelectItem>
            <SelectItem value="name">Name (A–Z)</SelectItem>
            <SelectItem value="products">Most products</SelectItem>
          </SelectContent>
        </Select>
      </section>

      {/* Uncategorised Products Alert Banner (when items need assignment) */}
      {!isLoadingLinks && metrics.uncategorisedProducts > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-lg border border-warning-border bg-warning-surface/40 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning-foreground" aria-hidden />
            <p className="text-xs leading-relaxed text-foreground">
              <strong className="font-semibold tabular-nums">
                {metrics.uncategorisedProducts} product
                {metrics.uncategorisedProducts === 1 ? "" : "s"}
              </strong>{" "}
              currently {metrics.uncategorisedProducts === 1 ? "has" : "have"} no category assigned.
              Assigning categories improves storefront filtering and buyer navigation.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0 bg-surface">
            <Link to="/admin/products" search={{ category: "uncategorised" }}>
              <span>Assign in Products</span>
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </Button>
        </div>
      )}

      {/* Main Category Architecture Cards */}
      {isError ? (
        <ErrorState
          title="Could not load categories"
          description={
            error instanceof Error ? error.message : "Failed to load product categories."
          }
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="rounded-lg border border-border bg-surface p-5">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="mt-3 h-6 w-2/3" />
              <Skeleton className="mt-2 h-10 w-full" />
              <Skeleton className="mt-4 h-16 w-full" />
            </div>
          ))}
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-8">
          <EmptyState
            icon={Tags}
            title={categories.length ? "No categories match your search" : "No categories created yet"}
            description={
              categories.length
                ? "Clear or change your search keyword to view all categories."
                : "Create material categories such as Structural Steel, Reinforcement Bars, or Roofing Sheets."
            }
            action={
              categories.length ? (
                <Button variant="outline" onClick={() => setSearch("")}>
                  Clear search
                </Button>
              ) : (
                <Button
                  onClick={() => setEditing({ ...EMPTY_CATEGORY, sort_order: 1 })}
                  className="bg-brand-cta hover:bg-brand-cta-hover"
                >
                  <Plus className="size-4" aria-hidden />
                  <span>Create First Category</span>
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredAndSorted.map((cat, idx) => {
            const summary = linksByCategory.get(cat.id) ?? {
              total: 0,
              active: 0,
              featured: 0,
              samples: [],
            };
            const isReordering = reorderingId === cat.id;

            return (
              <motion.article
                key={cat.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  delay: shouldReduceMotion ? 0 : Math.min(idx * 0.03, 0.18),
                }}
                className="flex flex-col justify-between rounded-lg border border-border bg-surface transition-colors hover:border-border-strong"
              >
                <div className="p-5">
                  {/* Top Control Header */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded border border-border bg-surface-sunken px-2 py-0.5 font-mono text-[11px] font-bold text-primary tabular-nums">
                        <FolderTree className="size-3 text-brand-steel" aria-hidden />
                        <span>Order #{cat.sort_order}</span>
                      </span>

                      {canNudgeOrder && (
                        <div className="flex items-center gap-0.5">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-7"
                            disabled={idx === 0 || isReordering}
                            onClick={() => nudgeOrder(cat, -1)}
                            aria-label={`Move ${cat.name} earlier`}
                            title="Move earlier"
                          >
                            <ArrowUp className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-7"
                            disabled={idx === filteredAndSorted.length - 1 || isReordering}
                            onClick={() => nudgeOrder(cat, 1)}
                            aria-label={`Move ${cat.name} later`}
                            title="Move later"
                          >
                            <ArrowDown className="size-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-8"
                        onClick={() => setEditing(cat)}
                        aria-label={`Edit ${cat.name}`}
                        title="Edit Category"
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-8 text-destructive hover:text-destructive"
                        onClick={() => setDeleting(cat)}
                        aria-label={`Delete ${cat.name}`}
                        title="Delete Category"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Category Name & Slug */}
                  <div className="mt-3.5">
                    <h2 className="font-display text-lg font-extrabold tracking-tight text-primary">
                      {cat.name}
                    </h2>
                    <p className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
                      /products?category={cat.slug}
                    </p>
                  </div>

                  <p className="mt-2.5 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-muted-foreground">
                    {cat.description?.trim() || "No engineering or procurement summary entered."}
                  </p>

                  {/* Product Relationship Breakdown */}
                  <div className="mt-4 rounded-md border border-border bg-surface-sunken/55 p-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-primary">Linked Products</span>
                      {isLoadingLinks ? (
                        <Skeleton className="h-4 w-20" />
                      ) : (
                        <span className="font-mono font-semibold text-primary tabular-nums">
                          {summary.total} total · {summary.active} active
                        </span>
                      )}
                    </div>

                    {!isLoadingLinks && (
                      <div className="mt-2">
                        {summary.samples.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {summary.samples.slice(0, 3).map((item) => (
                              <span
                                key={item.id}
                                className="max-w-[180px] truncate rounded border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-foreground"
                              >
                                {item.name}
                              </span>
                            ))}
                            {summary.total > 3 && (
                              <span className="px-1 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                                +{summary.total - 3} more
                              </span>
                            )}
                          </div>
                        ) : (
                          <p className="text-[11px] text-muted-foreground">
                            Empty group — assign items from Products Catalogue.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer */}
                <div className="flex items-center justify-between border-t border-border bg-surface-sunken/35 px-5 py-3 text-xs">
                  <span className="font-mono text-muted-foreground tabular-nums">
                    Updated {formatDate(cat.updated_at || cat.created_at)}
                  </span>
                  <Link
                    to="/admin/products"
                    search={{ category: cat.id }}
                    className="inline-flex items-center gap-1 font-semibold text-brand-steel hover:text-brand hover:underline"
                  >
                    <span>View products ({summary.total})</span>
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Category Modal */}
      {editing && (
        <CategoryEditorDialog
          category={editing}
          linkedSummary={editing.id ? linksByCategory.get(editing.id) : undefined}
          onClose={() => setEditing(null)}
          onSaved={() => {
            qc.invalidateQueries({ queryKey: ["admin-categories-full"] });
            qc.invalidateQueries({ queryKey: ["admin-categories"] });
            void router.invalidate();
            setEditing(null);
          }}
        />
      )}

      {/* Relationship-Aware Delete Confirmation */}
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete category “{deleting?.name}”?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-sm text-muted-foreground">
                {deletingSummary && deletingSummary.total > 0 ? (
                  <>
                    <p>
                      <strong className="font-semibold text-foreground tabular-nums">
                        {deletingSummary.total} product
                        {deletingSummary.total === 1 ? " is" : "s are"}
                      </strong>{" "}
                      currently linked to this category. Products will not be deleted, but they will
                      become <strong className="text-foreground">Uncategorised</strong> until
                      reassigned.
                    </p>
                    <div className="rounded-md border border-border bg-surface-sunken/70 p-3">
                      <p className="text-xs font-semibold text-primary">Affected items:</p>
                      <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs text-foreground">
                        {deletingSummary.samples.map((item) => (
                          <li key={item.id}>{item.name}</li>
                        ))}
                        {deletingSummary.total > deletingSummary.samples.length && (
                          <li className="text-muted-foreground">
                            …and {deletingSummary.total - deletingSummary.samples.length} more
                          </li>
                        )}
                      </ul>
                    </div>
                  </>
                ) : (
                  <p>
                    No products are currently assigned to this category. Removing it will not affect
                    any existing product records.
                  </p>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {deleting && deletingSummary && deletingSummary.total > 0 && (
                <Button asChild variant="outline" size="sm" onClick={() => setDeleting(null)}>
                  <Link to="/admin/products" search={{ category: deleting.id }}>
                    <span>Inspect products first</span>
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                </Button>
              )}
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleting && removeCategory(deleting)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deletingSummary && deletingSummary.total > 0
                  ? "Delete & Uncategorise"
                  : "Delete Category"}
              </AlertDialogAction>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}