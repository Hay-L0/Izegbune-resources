import { useEffect, useMemo, useState } from "react";
import {
  getPresetProductImageBySlug,
  resolvePresetProductImage,
} from "@/lib/preset-product-images";
import { cn } from "@/lib/utils";

/** Inline branded placeholder — never 404s, works offline and on any host. */
const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#eef2f7"/>
      <g fill="none" stroke="#9db0c9" stroke-width="10" stroke-linejoin="round">
        <rect x="120" y="150" width="160" height="100" rx="8"/>
        <path d="M120 220l40-35 35 30 30-25 55 40"/>
      </g>
      <circle cx="250" cy="182" r="12" fill="#9db0c9"/>
      <text x="200" y="300" text-anchor="middle" font-family="Poppins,Arial,sans-serif"
        font-size="22" fill="#7c8ea6">Image unavailable</text>
    </svg>`,
  );

type Props = {
  src?: string | null;
  alt: string;
  /** Product slug used to resolve or fall back to its preset photography. */
  fallbackSlug?: string | null;
  className?: string;
  /** Skip lazy loading for above-the-fold images. */
  eager?: boolean;
};

/**
 * Product/media image with preset resolution and resilient fallback.
 * Seeded catalogue items resolve to their local `/products/*.jpg` presets while
 * custom uploaded admin photos load normally (with query-proxy retry in dev).
 */
export function ProductImage({ src, alt, fallbackSlug, className, eager }: Props) {
  const candidates = useMemo(() => {
    const list: string[] = [];
    const primary = resolvePresetProductImage(src, fallbackSlug);
    if (primary) {
      list.push(primary);
      if (primary.startsWith("/api/public/media/")) {
        const mediaPath = primary.slice("/api/public/media/".length);
        if (mediaPath) {
          list.push(`/api/public/media?path=${encodeURIComponent(mediaPath)}`);
        }
      }
    }
    const presetFallback = getPresetProductImageBySlug(fallbackSlug);
    if (presetFallback && !list.includes(presetFallback)) {
      list.push(presetFallback);
    }
    list.push(PLACEHOLDER);
    return list;
  }, [src, fallbackSlug]);

  const [stage, setStage] = useState(0);

  // Reset fallback stage when the source or slug changes (e.g. after re-upload).
  useEffect(() => setStage(0), [src, fallbackSlug]);

  const resolved = candidates[Math.min(stage, candidates.length - 1)] ?? PLACEHOLDER;

  return (
    <img
      src={resolved}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setStage((s) => (s + 1 < candidates.length ? s + 1 : s))}
      className={cn("size-full object-cover", className)}
    />
  );
}
