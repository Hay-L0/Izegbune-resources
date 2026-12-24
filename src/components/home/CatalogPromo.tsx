import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";

/**
 * Compact promotional teaser for the catalogue. It is deliberately static: the
 * homepage never fetches products. The photos are the site's own product
 * images, used as decoration.
 */
export function CatalogPromo() {
  return (
    <section id="product-range" className="izems-public bg-mist py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
        <Reveal className="lg:col-span-5">
          <h2 className="text-balance font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
            Explore Our Product Range
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink/75 sm:text-lg">
            From steel products to essential building materials, discover supply solutions for
            construction, fabrication and industrial applications.
          </p>
          <Link
            to="/products"
            className="mt-8 inline-flex h-12 items-center gap-2 rounded-md bg-brand px-7 text-base font-semibold text-white transition-colors hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel focus-visible:ring-offset-2"
          >
            Explore Products <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>

        <Reveal delay={80} className="lg:col-span-7">
          <div className="grid grid-cols-6 grid-rows-2 gap-3 sm:gap-4">
            <img
              src="/products/h-beams.jpg"
              alt="Steel H-beams"
              width={600}
              height={600}
              loading="lazy"
              className="col-span-3 row-span-2 size-full rounded-sm object-cover"
            />
            <img
              src="/products/galvanized-pipes.jpg"
              alt="Galvanized steel pipes"
              width={600}
              height={400}
              loading="lazy"
              className="col-span-3 aspect-[3/2] w-full rounded-sm object-cover"
            />
            <img
              src="/products/steel-sheets.jpg"
              alt="Steel sheets"
              width={600}
              height={400}
              loading="lazy"
              className="col-span-3 aspect-[3/2] w-full rounded-sm object-cover"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
