import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { ProductCardData } from "@/lib/catalog.functions";
import { ProductImage } from "@/components/site/ProductImage";
import { Button } from "@/components/ui/button";

type Props = {
  product: ProductCardData;
  categoryName?: string | null;
  onInquire: (product: ProductCardData) => void;
};

export function ProductCard({ product, categoryName, onInquire }: Props) {
  const summary = product.short_description || product.description;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-md border border-border bg-surface transition-[border-color,box-shadow] duration-[var(--duration-normal)] hover:border-brand-steel/70 hover:shadow-sm">
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-[4/3] overflow-hidden border-b border-border/70 bg-surface-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        aria-label={`View details for ${product.name}`}
        tabIndex={-1}
      >
        <ProductImage
          src={product.image_url}
          fallbackSlug={product.slug}
          alt={product.name}
          className="izems-zoom transition-transform duration-500 ease-[var(--ease-industrial)] group-hover:scale-[1.03]"
        />
        {product.is_featured && (
          <span className="absolute left-3 top-3 rounded-xs bg-ink/90 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white">
            Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {categoryName && <p className="text-xs font-medium text-brand-steel">{categoryName}</p>}

        <h3 className="mt-1 font-display text-lg font-bold leading-snug tracking-tight text-ink">
          <Link
            to="/products/$slug"
            params={{ slug: product.slug }}
            className="rounded-xs transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.name}
          </Link>
        </h3>

        {summary && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {summary}
          </p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-5">
          <Button
            type="button"
            variant="brand"
            size="default"
            onClick={() => onInquire(product)}
            className="h-10 flex-1 whitespace-nowrap px-3.5"
          >
            Request quote
          </Button>
          <Button
            asChild
            variant="outline"
            size="default"
            className="h-10 shrink-0 whitespace-nowrap px-3.5"
          >
            <Link to="/products/$slug" params={{ slug: product.slug }}>
              Details
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
