import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Loader2, MessageCircle, Search, X } from "lucide-react";
import type { ProductCardData } from "@/lib/catalog.functions";
import { productsSearchSchema, SORT_OPTIONS, type CatalogSort } from "@/lib/catalog-search";
import { getSiteSettingsFromMatches, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { CatalogLoading, CatalogRouteError } from "@/components/catalog/CatalogStates";
import {
  ActiveFilterStrip,
  CatalogCategorySidebar,
  CatalogMobileFilterDrawer,
} from "@/components/catalog/CatalogFilters";
import { ProductCard } from "@/components/catalog/ProductCard";
import { QuoteDialog, type QuoteProduct } from "@/components/catalog/QuoteDialog";
import { PageHeaderBand } from "@/components/site/PageHeaderBand";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const SEARCH_DEBOUNCE_MS = 300;

export const Route = createFileRoute("/products/")({
  validateSearch: (search: Record<string, unknown>) => productsSearchSchema.parse(search),
  loaderDeps: ({ search }) => ({
    q: search.q,
    category: search.category,
    sort: search.sort,
    page: search.page,
  }),
  // Server functions are imported inside the loader (not at the top of the file)
  // so the route bundle never evaluates them during module start-up. See
  // HARDENING_REPORT.md ("Build output / chunk cycle").
  loader: async ({ deps }) => {
    const { getProducts } = await import("@/lib/catalog.functions");
    return getProducts({
      data: {
        q: deps.q,
        category: deps.category,
        sort: deps.sort ?? "featured",
        page: deps.page ?? 1,
      },
    });
  },
  head: ({ match, matches }) => {
    // Computed here (not at module level) so the route module never reads imported
    // values while the bundle is still initialising. See HARDENING_REPORT.md.
    const settings = getSiteSettingsFromMatches(matches);
    const title = `Products | ${settings.name}`;
    const description =
      `Explore ${settings.shortName} steel products and building materials: pipes, beams, sheets, rods and more for construction, fabrication and industrial projects in Nigeria.`;
    const filtered = !!(match.search.q || match.search.category || match.search.page);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        // Filtered/paged views are for people, not for the search index.
        ...(filtered ? [{ name: "robots", content: "noindex, follow" }] : []),
      ],
    };
  },
  pendingMs: 400,
  pendingComponent: CatalogLoading,
  errorComponent: CatalogRouteError,
  component: CatalogPage,
});

function CatalogPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/products/" });
  const isLoading = useRouterState({ select: (s) => s.isLoading });
  const [quoteProduct, setQuoteProduct] = useState<QuoteProduct | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);

  const categoryById = useMemo(
    () => new Map(data.categories.map((c) => [c.id, c])),
    [data.categories],
  );
  const visibleCategories = useMemo(
    () =>
      data.categories.filter((c) => (data.counts[c.id] ?? 0) > 0 || c.id === data.activeCategoryId),
    [data.categories, data.counts, data.activeCategoryId],
  );

  const activeCategory = data.activeCategoryId ? categoryById.get(data.activeCategoryId) : null;
  const q = search.q ?? "";
  const sort = search.sort ?? "featured";
  const activeFilterCount = (activeCategory ? 1 : 0) + (sort !== "featured" ? 1 : 0);

  function inquire(product: ProductCardData) {
    setQuoteProduct({
      id: product.id,
      name: product.name,
      category: product.category_id ? categoryById.get(product.category_id)?.name : null,
    });
    setQuoteOpen(true);
  }

  function updateSearch(patch: {
    q?: string | undefined;
    category?: string | undefined;
    sort?: CatalogSort | undefined;
    replace?: boolean;
  }) {
    const { replace, ...next } = patch;
    navigate({
      replace,
      search: (prev) => ({
        ...prev,
        ...("q" in next ? { q: next.q } : {}),
        ...("category" in next ? { category: next.category } : {}),
        ...("sort" in next ? { sort: next.sort === "featured" ? undefined : next.sort } : {}),
        page: undefined,
      }),
    });
  }

  function resetAll() {
    navigate({ search: () => ({}) });
  }

  const from = data.total === 0 ? 0 : (data.page - 1) * data.pageSize + 1;
  const to = data.total === 0 ? 0 : from + data.products.length - 1;

  return (
    <>
      <PageHeaderBand
        surface="cobalt"
        crumbs={[
          { label: "Home", to: "/" },
          activeCategory
            ? { label: "Products", to: "/products" }
            : { label: "Products" },
          ...(activeCategory ? [{ label: activeCategory.name }] : []),
        ]}
        eyebrow={activeCategory ? "Category directory" : "Commercial steel & materials catalogue"}
        title={activeCategory ? activeCategory.name : "Product catalogue"}
        description={
          activeCategory?.description ||
          "Browse steel pipes, structural sections, sheets, rods and industrial building materials."
        }
        rightSlot={
          <SearchBox
            urlQuery={q}
            loading={isLoading}
            onSearch={(nextQ, replace) => updateSearch({ q: nextQ || undefined, replace })}
          />
        }
      />

      {/* Main catalogue body */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[252px_1fr] lg:gap-10">
          {/* Desktop sticky sidebar */}
          <CatalogCategorySidebar
            categories={visibleCategories}
            counts={data.counts}
            totalActive={data.totalActive}
            activeCategoryId={data.activeCategoryId}
          />

          {/* Results column */}
          <div id="results" className="min-w-0 scroll-mt-24">
            {/* Mobile/tablet quick category chips (only shown if categories exist) */}
            {visibleCategories.length > 0 && (
              <nav
                aria-label="Quick category selection"
                className="-mx-4 mb-5 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 lg:hidden"
              >
                <ul className="flex gap-2">
                  <MobileCategoryLink
                    label="All"
                    count={data.totalActive}
                    active={!data.activeCategoryId}
                    slug={undefined}
                  />
                  {visibleCategories.map((c) => (
                    <MobileCategoryLink
                      key={c.id}
                      label={c.name}
                      count={data.counts[c.id] ?? 0}
                      active={c.id === data.activeCategoryId}
                      slug={c.slug}
                    />
                  ))}
                </ul>
              </nav>
            )}

            {/* Toolbar: Result count + mobile drawer trigger + desktop sort */}
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
              <div aria-live="polite" className="min-w-0">
                <p className="font-display text-lg font-bold text-ink sm:text-xl">
                  {activeCategory?.name ?? "All products"}
                </p>
                <p className="mt-0.5 text-sm tabular-nums text-muted-foreground">
                  {data.total === 0 ? (
                    "No products found"
                  ) : (
                    <>
                      Showing {from}–{to} of <AnimatedNumber value={data.total} /> product
                      {data.total === 1 ? "" : "s"}
                    </>
                  )}
                  {q ? ` for “${q}”` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <CatalogMobileFilterDrawer
                  categories={visibleCategories}
                  counts={data.counts}
                  totalActive={data.totalActive}
                  activeCategorySlug={activeCategory?.slug}
                  sort={sort}
                  activeFilterCount={activeFilterCount}
                  onApply={({ category, sort: nextSort }) =>
                    updateSearch({ category, sort: nextSort })
                  }
                  onReset={resetAll}
                />

                {/* Desktop sort control */}
                <div className="hidden items-center gap-2.5 sm:flex">
                  <label
                    htmlFor="catalogue-sort"
                    className="whitespace-nowrap text-sm font-medium text-muted-foreground"
                  >
                    Sort by
                  </label>
                  <Select
                    value={sort}
                    onValueChange={(value) => updateSearch({ sort: value as CatalogSort })}
                  >
                    <SelectTrigger
                      id="catalogue-sort"
                      className="h-10 w-[176px] bg-surface text-sm font-medium"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="end">
                      {SORT_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Removable active filter summary */}
            <ActiveFilterStrip
              query={q}
              categoryName={activeCategory?.name}
              onClearQuery={() => updateSearch({ q: undefined })}
              onClearCategory={() => updateSearch({ category: undefined })}
            />

            {/* Grid or empty/no-results states */}
            <div
              aria-busy={isLoading}
              className={cn(
                "transition-opacity duration-[var(--duration-normal)]",
                isLoading && "opacity-60",
              )}
            >
              {data.totalActive === 0 ? (
                <EmptyCatalogue />
              ) : data.products.length === 0 ? (
                <NoResults
                  query={q}
                  categoryName={activeCategory?.name}
                  onClearQuery={() => updateSearch({ q: undefined })}
                />
              ) : (
                <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
                  {data.products.map((product) => (
                    <li key={product.id}>
                      <ProductCard
                        product={product}
                        categoryName={
                          product.category_id ? categoryById.get(product.category_id)?.name : null
                        }
                        onInquire={inquire}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Pagination page={data.page} totalPages={data.totalPages} total={data.total} />
          </div>
        </div>
      </div>

      <QuoteDialog product={quoteProduct} open={quoteOpen} onOpenChange={setQuoteOpen} />
    </>
  );
}

function SearchBox({
  urlQuery,
  loading,
  onSearch,
}: {
  urlQuery: string;
  loading: boolean;
  onSearch: (next: string, replace?: boolean) => void;
}) {
  const [value, setValue] = useState(urlQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  // Keep input synced when URL changes externally (e.g., Clear all / Back button).
  useEffect(() => {
    setValue(urlQuery);
  }, [urlQuery]);

  // Global "/" shortcut focuses search when user isn't typing in a field.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Cleanup pending debounce timer on unmount.
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function scheduleSearch(next: string) {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      if (next.trim() !== urlQuery) onSearch(next.trim(), true);
    }, SEARCH_DEBOUNCE_MS);
  }

  function clearSearch() {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setValue("");
    if (urlQuery) onSearch("", false);
    inputRef.current?.focus();
  }

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        onSearch(value.trim(), false);
      }}
      className="flex gap-2"
    >
      <div className="relative flex-1">
        <label htmlFor="catalogue-search" className="sr-only">
          Search products by name, material, grade, category or code
        </label>
        {loading ? (
          <Loader2
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 animate-spin text-brand-steel"
            aria-hidden
          />
        ) : (
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
        )}
        <input
          ref={inputRef}
          id="catalogue-search"
          type="search"
          value={value}
          maxLength={100}
          onChange={(e) => {
            const next = e.target.value;
            setValue(next);
            scheduleSearch(next);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && value) {
              e.preventDefault();
              clearSearch();
            }
          }}
          placeholder="Search product, material, grade or code…"
          className="h-12 w-full rounded-md border border-white/20 bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky sm:text-base"
        />
        {value && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-surface-sunken hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <Button
        type="submit"
        variant="brand"
        size="lg"
        className="h-12 shrink-0 px-5 hover:bg-white hover:text-ink focus-visible:ring-white focus-visible:ring-offset-ink sm:px-6"
      >
        Search
      </Button>
    </form>
  );
}

function MobileCategoryLink({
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
    <li className="shrink-0">
      <Link
        from="/products/"
        to="/products"
        search={(prev) => ({ ...prev, category: slug, page: undefined })}
        aria-current={active ? "true" : undefined}
        className={cn(
          "inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-sm border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active
            ? "border-brand bg-brand text-white font-semibold"
            : "border-border bg-surface text-foreground hover:border-brand-steel",
        )}
      >
        <span>{label}</span>
        <span
          className={cn(
            "font-mono text-xs tabular-nums",
            active ? "text-white/80" : "text-muted-foreground",
          )}
        >
          {count}
        </span>
      </Link>
    </li>
  );
}

function EmptyCatalogue() {
  const settings = useSiteSettings();
  return (
    <div className="mt-8 rounded-md border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
      <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
        The catalogue is being updated
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        No products are currently available to display. Tell us what materials you need and our team
        will confirm availability and pricing directly.
      </p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild variant="brand" size="lg" className="h-11 px-7">
          <Link to="/quote">
            Request a quote
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="h-11 px-7">
          <a
            href={whatsappLink(
              `Hello ${settings.shortName}, I'd like to enquire about your products.`,
              settings.whatsappNumber,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="size-4" aria-hidden />
            Ask on WhatsApp
          </a>
        </Button>
      </div>
    </div>
  );
}

function NoResults({
  query,
  categoryName,
  onClearQuery,
}: {
  query: string;
  categoryName?: string;
  onClearQuery: () => void;
}) {
  const settings = useSiteSettings();
  return (
    <div className="mt-8 rounded-md border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
      <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
        {query ? "No products match your search" : "No products in this category"}
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        {query ? `We couldn't find “${query}”` : "There are no matching items"}
        {categoryName ? ` in ${categoryName}` : ""}. Try a different term, check the spelling, or
        reset your filters.
      </p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        {query && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onClearQuery}
            className="h-11 px-6"
          >
            Clear search
          </Button>
        )}
        <Button asChild variant="brand" size="lg" className="h-11 px-6">
          <Link from="/products/" to="/products" search={(prev) => ({ sort: prev.sort })}>
            Show all products
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="h-11 px-6">
          <a
            href={whatsappLink(
              `Hello ${settings.shortName}, I'm looking for ${query || "a product"} but couldn't find it on your site.`,
              settings.whatsappNumber,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="size-4" aria-hidden />
            Ask us
          </a>
        </Button>
      </div>
    </div>
  );
}

function pageWindow(page: number, total: number): (number | "gap")[] {
  const pages = new Set<number>([1, total, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

function Pagination({
  page,
  totalPages,
  total,
}: {
  page: number;
  totalPages: number;
  total: number;
}) {
  if (totalPages <= 1) return null;

  const base =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
      <p className="font-mono text-xs tabular-nums text-muted-foreground">
        Page {page} of {totalPages} · {total} product{total === 1 ? "" : "s"}
      </p>

      <nav
        aria-label="Catalogue pages"
        className="flex flex-wrap items-center justify-center gap-1.5"
      >
        {page > 1 ? (
          <Link
            from="/products/"
            to="/products"
            hash="results"
            search={(prev) => ({ ...prev, page: page - 1 === 1 ? undefined : page - 1 })}
            className={cn(base, "gap-1 border-border bg-surface text-ink hover:border-brand")}
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" aria-hidden />
            <span className="hidden sm:inline">Prev</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              base,
              "gap-1 border-border/60 bg-surface-sunken text-muted-foreground/60",
            )}
          >
            <ChevronLeft className="size-4" aria-hidden />
            <span className="hidden sm:inline">Prev</span>
          </span>
        )}

        {pageWindow(page, totalPages).map((p, i) =>
          p === "gap" ? (
            <span key={`gap-${i}`} aria-hidden className="px-1 text-muted-foreground">
              …
            </span>
          ) : (
            <Link
              key={p}
              from="/products/"
              to="/products"
              hash="results"
              search={(prev) => ({ ...prev, page: p === 1 ? undefined : p })}
              aria-current={p === page ? "page" : undefined}
              aria-label={`Page ${p}`}
              className={cn(
                base,
                "font-mono tabular-nums",
                p === page
                  ? "border-brand bg-brand font-semibold text-white"
                  : "border-border bg-surface text-ink hover:border-brand",
              )}
            >
              {p}
            </Link>
          ),
        )}

        {page < totalPages ? (
          <Link
            from="/products/"
            to="/products"
            hash="results"
            search={(prev) => ({ ...prev, page: page + 1 })}
            className={cn(base, "gap-1 border-border bg-surface text-ink hover:border-brand")}
            aria-label="Next page"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              base,
              "gap-1 border-border/60 bg-surface-sunken text-muted-foreground/60",
            )}
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="size-4" aria-hidden />
          </span>
        )}
      </nav>
    </div>
  );
}
