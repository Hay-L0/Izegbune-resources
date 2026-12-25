import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { SlidersHorizontal, X } from "lucide-react";
import type { CatalogCategory } from "@/lib/catalog.functions";
import { SORT_OPTIONS, type CatalogSort } from "@/lib/catalog-search";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type SidebarProps = {
  categories: CatalogCategory[];
  counts: Record<string, number>;
  totalActive: number;
  activeCategoryId: string | null;
};

/**
 * Desktop sticky category sidebar showing exact live counts from `getProducts`.
 */
export function CatalogCategorySidebar({
  categories,
  counts,
  totalActive,
  activeCategoryId,
}: SidebarProps) {
  return (
    <aside
      aria-label="Catalogue filters"
      className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
    >
      <div className="rounded-md border border-border bg-surface p-4">
        <h2 className="px-2.5 text-xs font-semibold tracking-wide text-muted-foreground">
          Categories
        </h2>
        <nav aria-label="Product categories" className="mt-2.5">
          <ul className="space-y-0.5">
            <SidebarCategoryLink
              label="All products"
              count={totalActive}
              active={!activeCategoryId}
              slug={undefined}
            />
            {categories.map((cat) => (
              <SidebarCategoryLink
                key={cat.id}
                label={cat.name}
                count={counts[cat.id] ?? 0}
                active={cat.id === activeCategoryId}
                slug={cat.slug}
              />
            ))}
          </ul>
        </nav>

        <div className="mt-5 border-t border-border px-2.5 pt-4">
          <p className="text-xs font-semibold text-ink">Search tip</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Search supports product names, materials, grades, brands, SKUs and product codes.
          </p>
        </div>
      </div>
    </aside>
  );
}

function SidebarCategoryLink({
  label,
  count,
  active,
  slug,
}: {
  label: string;
  count: number;
  active: boolean;
  slug: string | undefined;
}) {
  return (
    <li>
      <Link
        from="/products/"
        to="/products"
        search={(prev) => ({ ...prev, category: slug, page: undefined })}
        aria-current={active ? "true" : undefined}
        className={cn(
          "flex min-h-10 items-center justify-between gap-3 rounded-sm px-2.5 py-2 text-sm transition-colors duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active
            ? "bg-brand text-white font-semibold"
            : "text-foreground/85 hover:bg-surface-sunken hover:text-brand",
        )}
      >
        <span className="truncate">{label}</span>
        <span
          className={cn(
            "shrink-0 font-mono text-xs tabular-nums",
            active ? "text-white/80" : "text-muted-foreground",
          )}
        >
          {count}
        </span>
      </Link>
    </li>
  );
}

type MobileDrawerProps = {
  categories: CatalogCategory[];
  counts: Record<string, number>;
  totalActive: number;
  activeCategorySlug?: string;
  sort: CatalogSort;
  activeFilterCount: number;
  onApply: (next: { category?: string; sort: CatalogSort }) => void;
  onReset: () => void;
};

/**
 * Mobile / tablet filter & category drawer built on shadcn/ui Sheet.
 * Holds draft selections until the user chooses Apply or Reset.
 */
export function CatalogMobileFilterDrawer({
  categories,
  counts,
  totalActive,
  activeCategorySlug,
  sort,
  activeFilterCount,
  onApply,
  onReset,
}: MobileDrawerProps) {
  const [open, setOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState<string | undefined>(activeCategorySlug);
  const [draftSort, setDraftSort] = useState<CatalogSort>(sort);

  useEffect(() => {
    if (open) {
      setDraftCategory(activeCategorySlug);
      setDraftSort(sort);
    }
  }, [open, activeCategorySlug, sort]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="default"
          className="h-11 shrink-0 gap-2 px-4 lg:hidden"
        >
          <SlidersHorizontal className="size-4" aria-hidden />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex min-w-5 items-center justify-center rounded-xs bg-brand px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="izems-public flex w-[min(92vw,360px)] flex-col gap-0 border-l border-border bg-surface p-0"
      >
        <SheetHeader className="border-b border-border px-5 py-4 pr-14 text-left">
          <SheetTitle className="font-display text-lg font-bold text-ink">
            Categories &amp; sorting
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Filter the catalogue by category or change how products are ordered.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {/* Categories */}
          <fieldset>
            <legend className="text-xs font-semibold tracking-wide text-muted-foreground">
              Category
            </legend>
            <div className="mt-3 space-y-1.5">
              <DrawerCategoryOption
                label="All products"
                count={totalActive}
                selected={!draftCategory}
                onSelect={() => setDraftCategory(undefined)}
              />
              {categories.map((cat) => (
                <DrawerCategoryOption
                  key={cat.id}
                  label={cat.name}
                  count={counts[cat.id] ?? 0}
                  selected={draftCategory === cat.slug}
                  onSelect={() => setDraftCategory(cat.slug)}
                />
              ))}
            </div>
          </fieldset>

          {/* Sort */}
          <fieldset className="mt-7 border-t border-border pt-6">
            <legend className="text-xs font-semibold tracking-wide text-muted-foreground">
              Sort order
            </legend>
            <div className="mt-3 space-y-1.5">
              {SORT_OPTIONS.map((option) => {
                const selected = draftSort === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setDraftSort(option.value)}
                    className={cn(
                      "flex min-h-11 w-full cursor-pointer items-center justify-between rounded-sm border px-3.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border-brand bg-brand/5 font-semibold text-brand"
                        : "border-border bg-surface text-foreground hover:bg-surface-sunken",
                    )}
                  >
                    <span>{option.label}</span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2 rounded-xs border",
                        selected ? "border-brand bg-brand" : "border-border-strong bg-transparent",
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <SheetFooter className="flex-row gap-2.5 border-t border-border bg-surface-sunken/70 p-4">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-11 flex-1"
            onClick={() => {
              onReset();
              setOpen(false);
            }}
          >
            Reset
          </Button>
          <Button
            type="button"
            variant="brand"
            size="lg"
            className="h-11 flex-1"
            onClick={() => {
              onApply({ category: draftCategory, sort: draftSort });
              setOpen(false);
            }}
          >
            Apply filters
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function DrawerCategoryOption({
  label,
  count,
  selected,
  onSelect,
}: {
  label: string;
  count: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-sm border px-3.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected
          ? "border-brand bg-brand text-white"
          : "border-border bg-surface text-foreground hover:bg-surface-sunken",
      )}
    >
      <span className="truncate">{label}</span>
      <span
        className={cn(
          "shrink-0 font-mono text-xs tabular-nums",
          selected ? "text-white/80" : "text-muted-foreground",
        )}
      >
        {count}
      </span>
    </button>
  );
}

type ActiveFiltersProps = {
  query: string;
  categoryName?: string;
  onClearQuery: () => void;
  onClearCategory: () => void;
};

/**
 * Visible removable controls showing active search & category filters.
 */
export function ActiveFilterStrip({
  query,
  categoryName,
  onClearQuery,
  onClearCategory,
}: ActiveFiltersProps) {
  if (!query && !categoryName) return null;

  return (
    <div
      aria-label="Active filters"
      className="mt-4 flex flex-wrap items-center gap-2 border-b border-border pb-4"
    >
      <span className="mr-1 text-xs font-medium text-muted-foreground">Active:</span>

      {categoryName && (
        <button
          type="button"
          onClick={onClearCategory}
          aria-label={`Remove category filter: ${categoryName}`}
          className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>Category: {categoryName}</span>
          <X className="size-3.5" aria-hidden />
        </button>
      )}

      {query && (
        <button
          type="button"
          onClick={onClearQuery}
          aria-label={`Remove search term: ${query}`}
          className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>Search: “{query}”</span>
          <X className="size-3.5" aria-hidden />
        </button>
      )}

      <Link
        from="/products/"
        to="/products"
        search={(prev) => ({ sort: prev.sort })}
        className="ml-1 inline-flex min-h-8 items-center rounded-sm px-1.5 text-xs font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Clear all
      </Link>
    </div>
  );
}
