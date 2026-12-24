import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import placeholderStructural from "@/assets/placeholder-structural.jpg";
import type { ProductCardData } from "@/lib/catalog.functions";
import { productsSearchSchema, SORT_OPTIONS, type CatalogSort } from "@/lib/catalog-search";
import { siteConfig, whatsappLink } from "@/lib/site-config";
import { CatalogLoading, CatalogRouteError } from "@/components/catalog/CatalogStates";
import { ProductCard } from "@/components/catalog/ProductCard";
import { QuoteDialog, type QuoteProduct } from "@/components/catalog/QuoteDialog";
import { cn } from "@/lib/utils";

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
  head: ({ match }) => {
    // Computed here (not at module level) so the route module never reads imported
    // values while the bundle is still initialising. See HARDENING_REPORT.md.
    const title = `Products | ${siteConfig.name}`;
    const description =
      "Explore IZEMS steel products and building materials: pipes, beams, sheets, rods and more for construction, fabrication and industrial projects in Nigeria.";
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
  const isLoading = useRouterState({ select: (s) => s.isLoading });
  const [quoteProduct, setQuoteProduct] = useState<QuoteProduct | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);

  const categoryById = useMemo(
    () => new Map(data.categories.map((c) => [c.id, c])),
    [data.categories],
  );
  const visibleCategories = data.categories.filter(
    (c) => (data.counts[c.id] ?? 0) > 0 || c.id === data.activeCategoryId,
  );
  const activeCategory = data.activeCategoryId ? categoryById.get(data.activeCategoryId) : null;
  const q = search.q ?? "";
  const hasFilters = !!q || !!activeCategory;

  function inquire(product: ProductCardData) {
    setQuoteProduct({
      id: product.id,
      name: product.name,
      category: product.category_id ? categoryById.get(product.category_id)?.name : null,
    });
    setQuoteOpen(true);
  }

  const from = (data.page - 1) * data.pageSize + 1;
  const to = from + data.products.length - 1;

  return (
    <>
      {/* Catalogue hero */}
      <section
        aria-labelledby="catalogue-heading"
        className="relative isolate overflow-hidden bg-ink text-white"
      >
        <img
          src={placeholderStructural}
          alt=""
          className="absolute inset-0 -z-10 size-full object-cover opacity-40"
          style={{ objectPosition: "center 40%" }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <h1
            id="catalogue-heading"
            className="max-w-3xl text-balance font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl"
          >
            Quality Materials. Built for Every Project.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
            Explore our range of steel products and building materials, carefully presented to help
            you find the right supply solutions for your project.
          </p>
          <SearchBox key={q} initial={q} />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
          {/* Categories */}
          <nav
            aria-label="Product categories"
            className="min-w-0 lg:sticky lg:top-24 lg:self-start"
          >
            <h2 className="mb-3 hidden font-display text-base font-bold text-ink lg:block">
              Categories
            </h2>
            <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0">
              <CategoryItem
                label="All Products"
                count={data.totalActive}
                active={!data.activeCategoryId}
                slug={undefined}
              />
              {visibleCategories.map((c) => (
                <CategoryItem
                  key={c.id}
                  label={c.name}
                  count={data.counts[c.id] ?? 0}
                  active={c.id === data.activeCategoryId}
                  slug={c.slug}
                />
              ))}
            </ul>
          </nav>

          {/* Results */}
          <div id="results" className="min-w-0 scroll-mt-24">
            <Toolbar
              from={from}
              to={to}
              total={data.total}
              sort={search.sort ?? "featured"}
              query={q}
              categoryName={activeCategory?.name}
              hasFilters={hasFilters}
            />

            <div
              aria-busy={isLoading}
              className={cn("transition-opacity duration-200", isLoading && "opacity-60")}
            >
              {data.totalActive === 0 ? (
                <EmptyCatalogue />
              ) : data.products.length === 0 ? (
                <NoResults query={q} categoryName={activeCategory?.name} />
              ) : (
                <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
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

            <Pagination page={data.page} totalPages={data.totalPages} />
          </div>
        </div>
      </div>

      <QuoteDialog product={quoteProduct} open={quoteOpen} onOpenChange={setQuoteOpen} />
    </>
  );
}

function SearchBox({ initial }: { initial: string }) {
  const navigate = useNavigate({ from: "/products/" });
  const [value, setValue] = useState(initial);

  function submit(next: string) {
    navigate({
      search: (prev) => ({ ...prev, q: next.trim() || undefined, page: undefined }),
    });
  }

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        submit(value);
      }}
      className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"
    >
      <div className="relative flex-1">
        <label htmlFor="catalogue-search" className="sr-only">
          Search products
        </label>
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink/50"
          aria-hidden
        />
        <input
          id="catalogue-search"
          type="search"
          value={value}
          maxLength={100}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search by product, category or code"
          className="h-14 w-full rounded-md border border-transparent bg-white pl-12 pr-12 text-base text-ink placeholder:text-ink/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              setValue("");
              if (initial) submit("");
            }}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-md text-ink/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel"
          >
            <X className="size-5" />
          </button>
        )}
      </div>
      <button
        type="submit"
        className="inline-flex h-14 items-center justify-center rounded-md bg-steel px-8 text-base font-semibold text-white transition-colors hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        Search
      </button>
    </form>
  );
}

function CategoryItem({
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
          "flex items-center justify-between gap-3 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel lg:rounded-none lg:border-0 lg:border-l-2 lg:px-4 lg:py-2.5",
          active
            ? "border-ink bg-ink text-white lg:bg-white lg:text-brand lg:border-brand lg:font-semibold"
            : "border-alloy/70 bg-white text-ink/80 hover:border-ink lg:border-transparent lg:bg-transparent lg:hover:bg-white",
        )}
      >
        <span>{label}</span>
        <span
          className={cn(
            "text-xs tabular-nums",
            active ? "text-white/70 lg:text-brand/70" : "text-ink/50",
          )}
        >
          {count}
        </span>
      </Link>
    </li>
  );
}

function Toolbar({
  from,
  to,
  total,
  sort,
  query,
  categoryName,
  hasFilters,
}: {
  from: number;
  to: number;
  total: number;
  sort: CatalogSort;
  query: string;
  categoryName?: string;
  hasFilters: boolean;
}) {
  const navigate = useNavigate({ from: "/products/" });
  return (
    <div className="flex flex-col gap-4 border-b border-alloy/50 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div aria-live="polite">
        <p className="font-display text-xl font-bold text-ink">{categoryName ?? "All Products"}</p>
        <p className="mt-1 text-sm text-ink/70">
          {total === 0
            ? "No products found"
            : `Showing ${from}–${to} of ${total} product${total === 1 ? "" : "s"}`}
          {query ? ` for “${query}”` : ""}
        </p>
        {hasFilters && (
          <Link
            from="/products/"
            to="/products"
            search={(prev) => ({ sort: prev.sort })}
            className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand underline-offset-4 hover:underline"
          >
            <X className="size-3.5" aria-hidden /> Clear search and filters
          </Link>
        )}
      </div>
      <div className="flex items-center gap-3">
        <label htmlFor="catalogue-sort" className="text-sm font-medium text-ink/70">
          Sort by
        </label>
        <select
          id="catalogue-sort"
          value={sort}
          onChange={(e) =>
            navigate({
              search: (prev) => ({
                ...prev,
                sort: e.target.value === "featured" ? undefined : (e.target.value as CatalogSort),
                page: undefined,
              }),
            })
          }
          className="h-11 rounded-md border border-alloy bg-white px-3 text-sm font-medium text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function EmptyCatalogue() {
  return (
    <div className="mt-10 rounded-sm border border-dashed border-alloy bg-white px-6 py-16 text-center">
      <h2 className="font-display text-2xl font-bold text-ink">The catalogue is being updated</h2>
      <p className="mx-auto mt-3 max-w-md text-base text-ink/70">
        No products are published right now. Tell us what you need and we&apos;ll confirm
        availability and pricing directly.
      </p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          to="/"
          hash="contact"
          className="inline-flex h-12 items-center justify-center rounded-md bg-brand px-7 text-base font-semibold text-white hover:bg-ink"
        >
          Contact us
        </Link>
        <a
          href={whatsappLink("Hello IZEMS, I'd like to enquire about your products.")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center rounded-md border border-ink/30 px-7 text-base font-semibold text-ink hover:bg-mist"
        >
          Ask on WhatsApp
        </a>
      </div>
    </div>
  );
}

function NoResults({ query, categoryName }: { query: string; categoryName?: string }) {
  return (
    <div className="mt-10 rounded-sm border border-dashed border-alloy bg-white px-6 py-16 text-center">
      <h2 className="font-display text-2xl font-bold text-ink">No products match your search</h2>
      <p className="mx-auto mt-3 max-w-md text-base text-ink/70">
        {query ? `We couldn't find “${query}”` : "There are no products"}
        {categoryName ? ` in ${categoryName}` : ""}. Try a different word, check the spelling, or
        clear your filters.
      </p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          from="/products/"
          to="/products"
          search={(prev) => ({ sort: prev.sort })}
          className="inline-flex h-12 items-center justify-center rounded-md bg-brand px-7 text-base font-semibold text-white hover:bg-ink"
        >
          Show all products
        </Link>
        <a
          href={whatsappLink(
            `Hello IZEMS, I'm looking for ${query || "a product"} but couldn't find it on your site.`,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center rounded-md border border-ink/30 px-7 text-base font-semibold text-ink hover:bg-mist"
        >
          Can&apos;t find it? Ask us
        </a>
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

function Pagination({ page, totalPages }: { page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const item =
    "inline-flex h-11 min-w-11 items-center justify-center rounded-md border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel";
  return (
    <nav
      aria-label="Catalogue pages"
      className="mt-12 flex flex-wrap items-center justify-center gap-2"
    >
      {page > 1 ? (
        <Link
          from="/products/"
          to="/products"
          hash="results"
          search={(prev) => ({ ...prev, page: page - 1 === 1 ? undefined : page - 1 })}
          className={cn(item, "border-alloy bg-white text-ink hover:border-ink")}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </Link>
      ) : null}
      {pageWindow(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-ink/50">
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
              item,
              p === page
                ? "border-brand bg-brand text-white"
                : "border-alloy bg-white text-ink hover:border-ink",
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
          className={cn(item, "border-alloy bg-white text-ink hover:border-ink")}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}
