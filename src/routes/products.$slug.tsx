import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Check, FileSpreadsheet, MessageCircle, MessageSquareText } from "lucide-react";
import type { ProductCardData } from "@/lib/catalog.functions";
import { getSiteSettingsFromMatches, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import {
  CatalogLoading,
  CatalogRouteError,
  ProductNotFound,
} from "@/components/catalog/CatalogStates";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { QuoteDialog, type QuoteProduct } from "@/components/catalog/QuoteDialog";
import { AnimatedButton } from "@/components/ui/animated-button";
import { CopyButton } from "@/components/ui/copy-button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const isAbsolute = (url: string | null | undefined): url is string =>
  !!url && /^https?:\/\//i.test(url);

function plainText(value: string | null | undefined, max = 160): string | undefined {
  if (!value) return undefined;
  const t = value.replace(/\s+/g, " ").trim();
  if (!t) return undefined;
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

export const Route = createFileRoute("/products/$slug")({
  // Server functions are imported inside the loader (not at the top of the file)
  // so the route bundle never evaluates them during module start-up. See
  // HARDENING_REPORT.md ("Build output / chunk cycle").
  loader: async ({ params }) => {
    const { getProductBySlug } = await import("@/lib/catalog.functions");
    const result = await getProductBySlug({ data: { slug: params.slug } });
    if (!result) throw notFound();
    return result;
  },
  head: ({ loaderData, matches }) => {
    const settings = getSiteSettingsFromMatches(matches);
    const product = loaderData?.product;
    if (!product) return { meta: [{ title: `Product not found | ${settings.name}` }] };

    const title = product.seo_title || `${product.name} | ${settings.name}`;
    const description =
      plainText(product.meta_description, 160) ??
      plainText(product.short_description, 160) ??
      plainText(product.description, 160) ??
      `${product.name} from ${settings.name}. Request a quote for steel and building materials.`;
    const image = isAbsolute(product.og_image_url)
      ? product.og_image_url
      : isAbsolute(product.image_url)
        ? product.image_url
        : undefined;

    const jsonLd: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description,
    };
    if (image) jsonLd.image = image;
    if (product.sku) jsonLd.sku = product.sku;
    if (product.brand) jsonLd.brand = { "@type": "Brand", name: product.brand };
    if (loaderData?.category) jsonLd.category = loaderData.category.name;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        ...(image ? [{ property: "og:image", content: image }] : []),
        { name: "twitter:card", content: image ? "summary_large_image" : "summary" },
      ],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
    };
  },
  pendingMs: 400,
  pendingComponent: CatalogLoading,
  notFoundComponent: ProductNotFound,
  errorComponent: CatalogRouteError,
  component: ProductPage,
});

function ProductPage() {
  const settings = useSiteSettings();
  const { product, category, related } = Route.useLoaderData();
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [relatedQuote, setRelatedQuote] = useState<QuoteProduct | null>(null);
  const [relatedOpen, setRelatedOpen] = useState(false);

  const images = [product.image_url, ...(product.gallery ?? [])].filter(
    (src, i, all): src is string => !!src && all.indexOf(src) === i,
  );

  // Only fields that actually exist in the database are shown. Nothing here is
  // invented or defaulted.
  const specs = [
    { label: "Product code", value: product.product_code },
    { label: "SKU", value: product.sku },
    { label: "Brand", value: product.brand },
    { label: "Material", value: product.material },
    { label: "Grade", value: product.grade },
    { label: "Dimensions", value: product.dimensions },
    { label: "Thickness", value: product.thickness },
    { label: "Weight", value: product.weight },
    { label: "Colour", value: product.color },
  ].filter((s): s is { label: string; value: string } => !!s.value && !!s.value.trim());

  const quoteProduct: QuoteProduct = {
    id: product.id,
    name: product.name,
    category: category?.name ?? null,
  };

  const intro = product.short_description?.trim();
  const longDescription = product.description?.trim();

  function inquireRelated(p: ProductCardData) {
    setRelatedQuote({ id: p.id, name: p.name, category: category?.name ?? null });
    setRelatedOpen(true);
  }

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/products">Products</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {category && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link to="/products" search={{ category: category.slug }}>
                      {category.name}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{product.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <ProductGallery
            key={product.id}
            images={images}
            name={product.name}
            fallbackSlug={product.slug}
          />

          <div>
            {category && (
              <Link
                to="/products"
                search={{ category: category.slug }}
                className="text-sm font-semibold text-steel hover:underline"
              >
                {category.name}
              </Link>
            )}
            <h1 className="mt-2 text-balance font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
              {product.name}
            </h1>
            {intro && <p className="mt-4 text-lg leading-relaxed text-ink/75">{intro}</p>}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <AnimatedButton
                type="button"
                variant="brand"
                size="lg"
                onClick={() => setQuoteOpen(true)}
                className="h-12 rounded-sm px-7 text-base"
              >
                <MessageSquareText className="size-4" aria-hidden />
                <span>Quick Quote</span>
              </AnimatedButton>
              <Link
                to="/quote"
                search={{ product: product.id }}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-sm border border-border-strong bg-surface px-6 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <FileSpreadsheet className="size-4 text-brand-steel" aria-hidden />
                <span>Full Quotation Form</span>
              </Link>
              <a
                href={whatsappLink(
                  `Hello ${settings.shortName}, I'd like a quote for ${product.name}.`,
                  settings.whatsappNumber,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-sm border border-border-strong bg-surface px-6 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MessageCircle className="size-4 text-whatsapp" aria-hidden />
                <span>WhatsApp</span>
              </a>
            </div>
            <Link
              to="/products"
              search={category ? { category: category.slug } : undefined}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden /> Back to Products
            </Link>

            {specs.length > 0 && (
              <section aria-labelledby="specs-heading" className="mt-10">
                <h2 id="specs-heading" className="font-display text-xl font-bold text-ink">
                  Specifications
                </h2>
                <dl className="mt-4 border-t border-border">
                  {specs.map((s) => {
                    const copyable = s.label === "SKU" || s.label === "Product code";
                    return (
                      <div
                        key={s.label}
                        className="grid grid-cols-[9rem_1fr] items-center gap-4 border-b border-border py-3 text-sm sm:grid-cols-[11rem_1fr]"
                      >
                        <dt className="font-medium text-muted-foreground">{s.label}</dt>
                        <dd className="flex min-w-0 items-center justify-between gap-2 break-words font-semibold text-ink">
                          <span className={copyable ? "font-mono tabular-nums" : undefined}>
                            {s.value}
                          </span>
                          {copyable && (
                            <CopyButton
                              value={s.value}
                              label={`Copy ${s.label.toLowerCase()}`}
                              surface="light"
                            />
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>
            )}
          </div>
        </div>

        {(longDescription || product.applications.length > 0) && (
          <div className="mt-14 grid gap-10 border-t border-border pt-10 lg:grid-cols-2 lg:gap-14">
            {longDescription && (
              <section aria-labelledby="desc-heading">
                <h2 id="desc-heading" className="font-display text-xl font-bold text-ink">
                  Description
                </h2>
                <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-ink/75">
                  {longDescription}
                </p>
              </section>
            )}
            {product.applications.length > 0 && (
              <section aria-labelledby="apps-heading">
                <h2 id="apps-heading" className="font-display text-xl font-bold text-ink">
                  Typical applications
                </h2>
                <ul className="mt-4 grid gap-x-6 sm:grid-cols-2">
                  {product.applications.map((a) => (
                    <li
                      key={a}
                      className="flex items-start gap-2 border-b border-border py-2.5 text-sm text-ink/85 sm:text-base"
                    >
                      <Check className="mt-1 size-4 shrink-0 text-brand-steel" aria-hidden />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {related.length > 0 && (
          <section
            aria-labelledby="related-heading"
            className="mt-16 border-t border-alloy/50 pt-10"
          >
            <h2 id="related-heading" className="font-display text-2xl font-bold text-ink">
              Related products
            </h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <li key={p.id}>
                  <ProductCard
                    product={p}
                    categoryName={category?.name}
                    onInquire={inquireRelated}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <QuoteDialog product={quoteProduct} open={quoteOpen} onOpenChange={setQuoteOpen} />
      <QuoteDialog product={relatedQuote} open={relatedOpen} onOpenChange={setRelatedOpen} />
    </>
  );
}
