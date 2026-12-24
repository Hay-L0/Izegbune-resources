import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight, MessageCircle, MessageSquareText } from "lucide-react";
import type { ProductCardData } from "@/lib/catalog.functions";
import { siteConfig, whatsappLink } from "@/lib/site-config";
import {
  CatalogLoading,
  CatalogRouteError,
  ProductNotFound,
} from "@/components/catalog/CatalogStates";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { QuoteDialog, type QuoteProduct } from "@/components/catalog/QuoteDialog";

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
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    if (!product) return { meta: [{ title: `Product not found | ${siteConfig.name}` }] };

    const title = product.seo_title || `${product.name} | ${siteConfig.name}`;
    const description =
      plainText(product.meta_description, 160) ??
      plainText(product.short_description, 160) ??
      plainText(product.description, 160) ??
      `${product.name} from ${siteConfig.name}. Request a quote for steel and building materials.`;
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
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink/70">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link to="/" className="hover:text-brand">
                Home
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden />
            <li>
              <Link to="/products" className="hover:text-brand">
                Products
              </Link>
            </li>
            {category && (
              <>
                <ChevronRight className="size-3.5" aria-hidden />
                <li>
                  <Link
                    to="/products"
                    search={{ category: category.slug }}
                    className="hover:text-brand"
                  >
                    {category.name}
                  </Link>
                </li>
              </>
            )}
            <ChevronRight className="size-3.5" aria-hidden />
            <li aria-current="page" className="font-medium text-ink">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <ProductGallery key={product.id} images={images} name={product.name} />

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

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setQuoteOpen(true)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-brand px-7 text-base font-semibold text-white transition-colors hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel focus-visible:ring-offset-2"
              >
                <MessageSquareText className="size-4" aria-hidden /> Request a Quote
              </button>
              <a
                href={whatsappLink(`Hello IZEMS, I'd like a quote for ${product.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-ink/30 px-7 text-base font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel focus-visible:ring-offset-2"
              >
                <MessageCircle className="size-4" aria-hidden /> WhatsApp Inquiry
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
                <dl className="mt-4 border-t border-alloy/50">
                  {specs.map((s) => (
                    <div
                      key={s.label}
                      className="grid grid-cols-[9rem_1fr] gap-4 border-b border-alloy/50 py-3 text-sm sm:grid-cols-[11rem_1fr]"
                    >
                      <dt className="font-medium text-ink/70">{s.label}</dt>
                      <dd className="break-words font-semibold text-ink">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </div>
        </div>

        {(longDescription || product.applications.length > 0) && (
          <div className="mt-14 grid gap-10 border-t border-alloy/50 pt-10 lg:grid-cols-2 lg:gap-14">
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
                <ul className="mt-4 grid gap-2 text-base text-ink/75 sm:grid-cols-2">
                  {product.applications.map((a) => (
                    <li key={a} className="border-l-2 border-steel pl-3">
                      {a}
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
