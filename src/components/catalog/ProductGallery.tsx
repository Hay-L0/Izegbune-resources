import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ProductImage } from "@/components/site/ProductImage";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  name,
  fallbackSlug,
}: {
  images: string[];
  name: string;
  fallbackSlug?: string | null;
}) {
  const [index, setIndex] = useState(0);
  const list = images.length ? images : [null];
  const current = list[Math.min(index, list.length - 1)];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-sm border border-border bg-white sm:aspect-[4/3] lg:aspect-square">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current ?? fallbackSlug ?? "fallback"}
            initial={{ opacity: 0.65 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.65 }}
            transition={{ duration: 0.18 }}
            className="size-full"
          >
            <ProductImage
              src={current}
              fallbackSlug={fallbackSlug}
              alt={name}
              eager
              className="object-contain"
            />
          </motion.div>
        </AnimatePresence>
      </div>
      {list.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:gap-3" aria-label="Product images">
          {list.map((src, i) => (
            <li key={`${src}-${i}`}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1} of ${list.length}`}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "aspect-square w-full overflow-hidden rounded-sm border-2 bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel",
                  i === index ? "border-brand" : "border-transparent hover:border-alloy",
                )}
              >
                <ProductImage src={src} fallbackSlug={i === 0 ? fallbackSlug : undefined} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
