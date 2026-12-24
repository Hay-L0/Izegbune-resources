import { Link } from "@tanstack/react-router";
import type { ProductCardData } from "@/lib/catalog.functions";
import { ProductImage } from "@/components/site/ProductImage";

type Props = {
  product: ProductCardData;
  categoryName?: string | null;
  onInquire: (product: ProductCardData) => void;
};

export function ProductCard({ product, categoryName, onInquire }: Props) {
  const summary = product.short_description || product.description;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-alloy/50 bg-white transition-colors hover:border-steel">
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-[4/3] overflow-hidden bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel"
        aria-label={`View details for ${product.name}`}
        tabIndex={-1}
      >
        <ProductImage
          src={product.image_url}
          alt={product.name}
          className="izems-zoom transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {product.is_featured && (
          <span className="absolute left-3 top-3 rounded-sm bg-ink px-2.5 py-1 text-xs font-semibold text-white">
            Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {categoryName && <p className="text-sm font-medium text-steel">{categoryName}</p>}
        <h3 className="mt-1 font-display text-lg font-bold leading-snug text-ink">
          <Link
            to="/products/$slug"
            params={{ slug: product.slug }}
            className="hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel"
          >
            {product.name}
          </Link>
        </h3>
        {summary && (
          <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-ink/70">{summary}</p>
        )}

        <div className="mt-5 flex gap-2">
          <Link
            to="/products/$slug"
            params={{ slug: product.slug }}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-md border border-ink/30 px-3.5 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel focus-visible:ring-offset-2"
          >
            View Details
          </Link>
          <button
            type="button"
            onClick={() => onInquire(product)}
            className="inline-flex h-10 flex-1 items-center justify-center whitespace-nowrap rounded-md bg-brand px-3 text-sm font-semibold text-white transition-colors hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel focus-visible:ring-offset-2"
          >
            Request Inquiry
          </button>
        </div>
      </div>
    </article>
  );
}
