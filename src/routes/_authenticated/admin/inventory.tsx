import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowDownUp,
  ArrowUpRight,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Download,
  Minus,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import {
  exportCsv,
  formatCurrency,
  formatDate,
  toneClass,
} from "@/lib/admin-ui";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/admin/AdminShell";
import {
  getStockAvailability,
  type AdjustmentMode,
  type InventoryRow,
} from "@/components/admin/inventory/inventory-types";
import { StockAdjustDialog } from "@/components/admin/inventory/StockAdjustDialog";
import { InventoryEditDialog } from "@/components/admin/inventory/InventoryEditDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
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

export const Route = createFileRoute("/_authenticated/admin/inventory")({
  component: InventoryAdmin,
});

type InventorySort = "name_asc" | "qty_asc" | "qty_desc" | "updated_desc";
type AvailabilityFilter = "all" | "in_stock" | "low_stock" | "out_of_stock";

const PAGE_SIZE = 15;

function InventoryAdmin() {
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [avFilter, setAvFilter] = useState<AvailabilityFilter>("all");
  const [sortBy, setSortBy] = useState<InventorySort>("name_asc");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [editing, setEditing] = useState<InventoryRow | null>(null);
  const [adjustTarget, setAdjustTarget] = useState<{
    row: InventoryRow;
    mode: AdjustmentMode;
  } | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id,name")
        .order("sort_order");
      if (error) throw error;
      return (data ?? []) as { id: string; name: string }[];
    },
  });

  const {
    data: rows = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin-inventory"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select(
          "id,name,sku,category_id,stock_quantity,low_stock_threshold,min_stock,max_stock,warehouse,supplier,cost_price,selling_price,updated_at",
        )
        .order("name");
      if (error) throw error;
      return (data ?? []) as InventoryRow[];
    },
  });

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.id, c.name);
    return map;
  }, [categories]);

  const counts = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;

    for (const r of rows) {
      const av = getStockAvailability(r);
      if (av.key === "out_of_stock") outOfStock += 1;
      else if (av.key === "low_stock") lowStock += 1;
      else inStock += 1;
    }

    return {
      all: rows.length,
      inStock,
      lowStock,
      outOfStock,
      belowThreshold: lowStock + outOfStock,
    };
  }, [rows]);

  const filteredAndSorted = useMemo(() => {
    let list = rows;

    if (categoryFilter === "uncategorised") {
      list = list.filter((r) => !r.category_id);
    } else if (categoryFilter !== "all") {
      list = list.filter((r) => r.category_id === categoryFilter);
    }

    if (avFilter !== "all") {
      list = list.filter((r) => getStockAvailability(r).key === avFilter);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((r) =>
        [r.name, r.sku, r.warehouse, r.supplier]
          .filter(Boolean)
          .some((val) => val!.toLowerCase().includes(q)),
      );
    }

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "qty_asc":
          return a.stock_quantity - b.stock_quantity || a.name.localeCompare(b.name);
        case "qty_desc":
          return b.stock_quantity - a.stock_quantity || a.name.localeCompare(b.name);
        case "updated_desc":
          return (Date.parse(b.updated_at) || 0) - (Date.parse(a.updated_at) || 0);
        case "name_asc":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return sorted;
  }, [rows, categoryFilter, avFilter, search, sortBy]);

  const totalCount = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const paginatedRows = filteredAndSorted.slice(pageStart, pageStart + PAGE_SIZE);

  const hasActiveFilters =
    Boolean(search.trim()) || categoryFilter !== "all" || avFilter !== "all";
  const activeFilterCount =
    (categoryFilter !== "all" ? 1 : 0) + (avFilter !== "all" ? 1 : 0);

  const catName = (id: string | null) => (id ? categoryMap.get(id) ?? "—" : "—");

  function clearFilters() {
    setSearch("");
    setCategoryFilter("all");
    setAvFilter("all");
    setPage(1);
  }

  function exportRows() {
    if (!filteredAndSorted.length) {
      toast.error("Nothing to export");
      return;
    }
    exportCsv(
      "inventory",
      filteredAndSorted.map((r) => ({
        SKU: r.sku ?? "",
        Product: r.name,
        Category: catName(r.category_id),
        Quantity: r.stock_quantity,
        Warehouse: r.warehouse ?? "",
        Supplier: r.supplier ?? "",
        "Cost Price": r.cost_price ?? "",
        "Selling Price": r.selling_price ?? "",
        "Min Stock": r.min_stock,
        "Max Stock": r.max_stock ?? "",
        Availability: getStockAvailability(r).label,
        "Last Updated": formatDate(r.updated_at),
      })),
    );
    toast.success("Exported CSV");
  }

  function refreshInventory() {
    qc.invalidateQueries({ queryKey: ["admin-inventory"] });
    qc.invalidateQueries({ queryKey: ["admin-products"] });
  }

  const statusTabs: { key: AvailabilityFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: counts.all },
    { key: "in_stock", label: "In Stock", count: counts.inStock },
    { key: "low_stock", label: "Low Stock", count: counts.lowStock },
    { key: "out_of_stock", label: "Out of Stock", count: counts.outOfStock },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Inventory Management"
        description="Track stock levels, warehouses, suppliers and pricing."
        action={
          <Button variant="outline" onClick={exportRows} className="h-9">
            <Download className="size-4" aria-hidden />
            <span>Export CSV</span>
          </Button>
        }
      />

      {/* Low / Out-of-Stock Attention Strip */}
      {!isLoading && counts.belowThreshold > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-lg border border-warning-border bg-warning-surface px-4 py-3 text-sm text-warning-foreground sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="size-4 shrink-0" aria-hidden />
            <span className="tabular-nums">
              {counts.belowThreshold} item(s) at or below their low-stock threshold
              {counts.outOfStock > 0 ? ` (${counts.outOfStock} out of stock)` : ""}.
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {counts.lowStock > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setAvFilter("low_stock");
                  setPage(1);
                }}
                className="h-8 bg-surface text-xs"
              >
                View low stock
              </Button>
            )}
            {counts.outOfStock > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setAvFilter("out_of_stock");
                  setPage(1);
                }}
                className="h-8 bg-surface text-xs"
              >
                View out of stock
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Search, Segmented Status Controls & Filters */}
      <section className="space-y-3 rounded-lg border border-border bg-surface p-3.5 sm:p-4">
        {/* Segmented Availability Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Stock availability filter"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-surface-sunken p-1"
          >
            {statusTabs.map((tab) => {
              const active = avFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setAvFilter(tab.key);
                    setPage(1);
                  }}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                    active
                      ? "bg-surface text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">
                    {isLoading ? "—" : tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {!isLoading && (
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {totalCount === 0
                ? "0 records"
                : `Showing ${pageStart + 1}–${Math.min(pageStart + PAGE_SIZE, totalCount)} of ${totalCount}`}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              placeholder="Search by product name, SKU, warehouse, or supplier…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="h-10 bg-background pl-9 pr-9"
              aria-label="Search inventory"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Desktop Controls */}
          <div className="hidden items-center gap-2 md:flex">
            <Select
              value={categoryFilter}
              onValueChange={(v) => {
                setCategoryFilter(v);
                setPage(1);
              }}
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

            <Select value={sortBy} onValueChange={(v) => setSortBy(v as InventorySort)}>
              <SelectTrigger className="h-10 w-44 bg-background" aria-label="Sort inventory">
                <ArrowDownUp className="mr-1.5 size-3.5 text-muted-foreground" aria-hidden />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name_asc">Name (A–Z)</SelectItem>
                <SelectItem value="qty_asc">Lowest stock</SelectItem>
                <SelectItem value="qty_desc">Highest stock</SelectItem>
                <SelectItem value="updated_desc">Recently updated</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Mobile Filters Sheet */}
          <div className="flex items-center gap-2 md:hidden">
            <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="h-10 flex-1 justify-between">
                  <span className="flex items-center gap-2">
                    <SlidersHorizontal className="size-4 text-brand-steel" aria-hidden />
                    <span>Category &amp; Sort</span>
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
                  <SheetTitle>Filter &amp; Sort Inventory</SheetTitle>
                  <SheetDescription>
                    Narrow records by category, availability, or sort order.
                  </SheetDescription>
                </SheetHeader>

                <div className="mt-6 flex-1 space-y-5">
                  <div className="grid gap-1.5">
                    <Label>Category</Label>
                    <Select
                      value={categoryFilter}
                      onValueChange={(v) => {
                        setCategoryFilter(v);
                        setPage(1);
                      }}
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
                    <Label>Sort Order</Label>
                    <Select value={sortBy} onValueChange={(v) => setSortBy(v as InventorySort)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="name_asc">Name (A–Z)</SelectItem>
                        <SelectItem value="qty_asc">Lowest stock</SelectItem>
                        <SelectItem value="qty_desc">Highest stock</SelectItem>
                        <SelectItem value="updated_desc">Recently updated</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <SheetFooter className="mt-6 gap-2 border-t border-border pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      clearFilters();
                      setMobileFiltersOpen(false);
                    }}
                  >
                    Clear filters
                  </Button>
                  <Button onClick={() => setMobileFiltersOpen(false)}>Done</Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
              {search.trim() && <span>Search: “{search.trim()}”</span>}
              {categoryFilter !== "all" && (
                <span>
                  Category:{" "}
                  {categoryFilter === "uncategorised"
                    ? "Uncategorised"
                    : categoryMap.get(categoryFilter) ?? "Selected"}
                </span>
              )}
              {avFilter !== "all" && (
                <span>
                  Availability:{" "}
                  {avFilter === "in_stock"
                    ? "In Stock"
                    : avFilter === "low_stock"
                      ? "Low Stock"
                      : "Out of Stock"}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={clearFilters}
              className="cursor-pointer font-semibold text-brand-steel hover:underline"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      {isError ? (
        <ErrorState
          title="Could not load inventory"
          description={
            error instanceof Error ? error.message : "Failed to load inventory records."
          }
          action={
            <Button variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop / Tablet Inventory Table */}
          <div className="hidden overflow-hidden rounded-lg border border-border bg-surface md:block">
            <Table className="min-w-[780px]">
              <TableHeader>
                <TableRow className="bg-surface-sunken/70 hover:bg-surface-sunken/70">
                  <TableHead>SKU</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead className="hidden lg:table-cell">Warehouse / Supplier</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead className="hidden md:table-cell text-right">Selling</TableHead>
                  <TableHead>Availability</TableHead>
                  <TableHead className="hidden xl:table-cell">Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading &&
                  Array.from({ length: 6 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={8}>
                        <Skeleton className="h-9 w-full" />
                      </TableCell>
                    </TableRow>
                  ))}

                {!isLoading &&
                  paginatedRows.map((r) => {
                    const av = getStockAvailability(r);
                    return (
                      <TableRow
                        key={r.id}
                        className={cn(
                          "hover:bg-surface-sunken/40",
                          av.tone === "danger" && "bg-danger-surface/25",
                          av.tone === "warning" && "bg-warning-surface/25",
                        )}
                      >
                        <TableCell className="font-mono text-xs">
                          {r.sku ? (
                            <span className="inline-flex items-center gap-1.5 tabular-nums">
                              <span>{r.sku}</span>
                              <CopyButton
                                value={r.sku}
                                label={`Copy SKU ${r.sku}`}
                                surface="light"
                              />
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>

                        <TableCell>
                          <div className="min-w-0">
                            <Link
                              to="/admin/products"
                              search={{ q: r.name }}
                              className="inline-flex items-center gap-1 font-medium text-primary hover:text-brand-steel hover:underline"
                            >
                              <span>{r.name}</span>
                              <ArrowUpRight className="size-3 shrink-0 opacity-60" aria-hidden />
                            </Link>
                            <div className="text-xs text-muted-foreground">
                              {catName(r.category_id)}
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="hidden text-xs lg:table-cell">
                          <div className="font-medium text-foreground">
                            {r.warehouse || "—"}
                          </div>
                          {r.supplier && (
                            <div className="text-muted-foreground">{r.supplier}</div>
                          )}
                        </TableCell>

                        <TableCell className="tabular-nums">
                          <div className="font-mono text-sm font-bold text-primary">
                            {r.stock_quantity}
                          </div>
                          <div className="font-mono text-[11px] text-muted-foreground">
                            Low ≤{r.low_stock_threshold}
                          </div>
                        </TableCell>

                        <TableCell className="hidden text-right font-mono text-xs tabular-nums md:table-cell">
                          {formatCurrency(r.selling_price)}
                        </TableCell>

                        <TableCell>
                          <Badge className={cn("font-semibold", toneClass[av.tone])}>
                            {av.label}
                          </Badge>
                        </TableCell>

                        <TableCell className="hidden font-mono text-xs text-muted-foreground tabular-nums xl:table-cell">
                          {formatDate(r.updated_at)}
                        </TableCell>

                        <TableCell>
                          <div className="flex justify-end gap-1">
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => setAdjustTarget({ row: r, mode: "add" })}
                              aria-label={`Restock ${r.name}`}
                              title="Restock"
                            >
                              <Plus className="size-4 text-emerald-600" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => setAdjustTarget({ row: r, mode: "reduce" })}
                              aria-label={`Reduce ${r.name}`}
                              title="Reduce"
                            >
                              <Minus className="size-4 text-amber-600" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => setEditing(r)}
                              aria-label={`Edit ${r.name}`}
                              title="Edit inventory"
                            >
                              <Pencil className="size-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}

                {!isLoading && paginatedRows.length === 0 && (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={8} className="p-8">
                      <EmptyState
                        icon={Boxes}
                        title="No matching inventory"
                        description={
                          hasActiveFilters
                            ? "Try clearing your search, category, or availability filter."
                            : "Products added to your catalogue will appear here for stock tracking."
                        }
                        action={
                          hasActiveFilters ? (
                            <Button variant="outline" onClick={clearFilters}>
                              Clear filters
                            </Button>
                          ) : undefined
                        }
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Structured Inventory Cards */}
          <div className="space-y-3 md:hidden">
            {isLoading &&
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-lg border border-border bg-surface p-4">
                  <Skeleton className="h-24 w-full" />
                </div>
              ))}

            {!isLoading &&
              paginatedRows.map((r) => {
                const av = getStockAvailability(r);
                return (
                  <article
                    key={r.id}
                    className={cn(
                      "rounded-lg border border-border bg-surface p-4",
                      av.tone === "danger" && "border-danger-border/70 bg-danger-surface/15",
                      av.tone === "warning" && "border-warning-border/70 bg-warning-surface/15",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to="/admin/products"
                          search={{ q: r.name }}
                          className="block truncate font-display text-sm font-bold text-primary hover:underline"
                        >
                          {r.name}
                        </Link>
                        <p className="mt-0.5 font-mono text-xs text-muted-foreground tabular-nums">
                          {r.sku || "No SKU"} · {catName(r.category_id)}
                        </p>
                      </div>
                      <Badge className={cn("shrink-0 font-semibold", toneClass[av.tone])}>
                        {av.label}
                      </Badge>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-md border border-border bg-surface-sunken/60 p-2.5 text-xs">
                      <div>
                        <span className="text-[11px] text-muted-foreground">Quantity</span>
                        <p className="font-mono text-base font-extrabold text-primary tabular-nums">
                          {r.stock_quantity}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] text-muted-foreground">Threshold</span>
                        <p className="font-mono text-sm font-semibold text-foreground tabular-nums">
                          ≤{r.low_stock_threshold}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] text-muted-foreground">Selling</span>
                        <p className="font-mono text-sm font-semibold text-foreground tabular-nums">
                          {formatCurrency(r.selling_price)}
                        </p>
                      </div>
                    </div>

                    {r.warehouse && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Warehouse: <span className="text-foreground">{r.warehouse}</span>
                      </p>
                    )}

                    <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setAdjustTarget({ row: r, mode: "add" })}
                        className="min-h-[44px] text-xs font-semibold"
                      >
                        <Plus className="size-4 text-emerald-600" aria-hidden />
                        <span>Restock</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setAdjustTarget({ row: r, mode: "reduce" })}
                        className="min-h-[44px] text-xs font-semibold"
                      >
                        <Minus className="size-4 text-amber-600" aria-hidden />
                        <span>Reduce</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setEditing(r)}
                        className="min-h-[44px] text-xs font-semibold"
                      >
                        <Pencil className="size-4" aria-hidden />
                        <span>Edit</span>
                      </Button>
                    </div>
                  </article>
                );
              })}

            {!isLoading && paginatedRows.length === 0 && (
              <div className="rounded-lg border border-border bg-surface p-6">
                <EmptyState
                  icon={Boxes}
                  title="No matching inventory"
                  description={
                    hasActiveFilters
                      ? "Try clearing your search, category, or availability filter."
                      : "Products added to your catalogue will appear here for stock tracking."
                  }
                  action={
                    hasActiveFilters ? (
                      <Button variant="outline" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    ) : undefined
                  }
                />
              </div>
            )}
          </div>

          {!isLoading && totalPages > 1 && (
            <nav
              aria-label="Inventory pagination"
              className="flex flex-col items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 sm:flex-row"
            >
              <p className="font-mono text-xs text-muted-foreground tabular-nums">
                Page {safePage} of {totalPages} · {totalCount} record
                {totalCount === 1 ? "" : "s"}
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="size-4" aria-hidden />
                  <span>Previous</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <span>Next</span>
                  <ChevronRight className="size-4" aria-hidden />
                </Button>
              </div>
            </nav>
          )}
        </>
      )}

      {adjustTarget && (
        <StockAdjustDialog
          row={adjustTarget.row}
          initialMode={adjustTarget.mode}
          onClose={() => setAdjustTarget(null)}
          onApplied={() => {
            setAdjustTarget(null);
            refreshInventory();
          }}
        />
      )}

      {editing && (
        <InventoryEditDialog
          row={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refreshInventory();
          }}
        />
      )}
    </div>
  );
}
