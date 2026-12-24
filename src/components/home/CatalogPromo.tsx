import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { homeProductCategories } from "@/lib/home-media";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/Reveal";
import { cn } from "@/lib/utils";

/**
 * Product category discovery using the four verified catalogue shortcuts
 * (`footerProductLinks`). Each category links directly to the live filtered
 * catalogue on `/products?q=...`.
 */
export function CatalogPromo() {
  return (
    <section
      id="product-range"
      aria-labelledby="product-range-heading"
      className="izems-public border-t border-border bg-surface-sunken py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header row */}
        <Reveal className="flex flex-col justify-between gap-6 border-b border-border pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-brand-steel sm:text-[13px]">
              Product catalogue
            </p>
            <h2
              id="product-range-heading"
              className="mt-3 text-balance font-display text-[clamp(1.9rem,3.4vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink"
            >
              Core steel categories, ready to browse.
            </h2>
            <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
              Select a product group to jump directly into matching items, or open the complete
              catalogue to compare sizes and request a quote.
            </p>
          </div>

          <Button
            asChild
            variant="brand"
            size="lg"
            className="h-12 shrink-0 px-7 self-start lg:self-auto"
          >
            <Link to="/products">
              View all products
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        </Reveal>

        {/* Asymmetric editorial 2-row category showcase */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
          {homeProductCategories.map((cat, idx) => {
            // Alternating asymmetric spans create deliberate editorial rhythm:
            // Row 1: 7 cols + 5 cols | Row 2: 5 cols + 7 cols
            const isWide = idx === 0 || idx === 3;
            return (
              <Reveal
                key={cat.q}
                delay={idx * 55}
                className={cn(isWide ? "lg:col-span-7" : "lg:col-span-5")}
              >
                <Link
                  to="/products"
                  search={{ q: cat.q }}
                  className="group flex h-full flex-col overflow-hidden rounded-md border border-border bg-surface transition-[border-color,box-shadow] duration-[var(--duration-normal)] hover:border-brand-steel/60 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-sunken"
                >
                  <div
                    className={cn(
                      "relative overflow-hidden bg-brand-navy-darkest",
                      isWide ? "aspect-[16/10] lg:aspect-[16/9]" : "aspect-[16/10] lg:aspect-[4/3]",
                    )}
                  >
                    <img
                      src={cat.image}
                      alt={cat.alt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: cat.position }}
                      className="izems-zoom size-full object-cover transition-transform duration-500 ease-[var(--ease-industrial)] group-hover:scale-[1.04]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-40" />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-xs tabular-nums text-brand-steel">
                          {cat.index}
                        </span>
                        <ArrowRight
                          className="size-4 text-muted-foreground transition-transform duration-[var(--duration-fast)] group-hover:translate-x-1 group-hover:text-brand"
                          aria-hidden
                        />
                      </div>
                      <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                        {cat.label}
                      </h3>
                      <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                        {cat.summary}
                      </p>
                    </div>

                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition-colors group-hover:text-ink">
                      Explore {cat.label.toLowerCase()}
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
