import { useState } from "react";
import { ProductImage } from "@/components/site/ProductImage";
import { cn } from "@/lib/utils";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const list = images.length ? images : [null];
  const current = list[Math.min(index, list.length - 1)];

  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-sm border border-alloy/50 bg-white sm:aspect-[4/3] lg:aspect-square">
        <ProductImage src={current} alt={name} eager className="object-contain" />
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
                <ProductImage src={src} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
