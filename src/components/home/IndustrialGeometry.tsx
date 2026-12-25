import type { HomeRangeKey } from "@/lib/home-media";
import { cn } from "@/lib/utils";

/**
 * Geometric cross-section symbol tied directly to IZEMS's four real steel
 * product categories (`pipe`, `sheet`, `beam`, `rod`) plus `overview`.
 */
export function SteelProfileMark({
  profile,
  className,
}: {
  profile: HomeRangeKey | "overview";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={cn("size-7 shrink-0", className)}
    >
      {profile === "overview" && (
        <g stroke="currentColor" strokeWidth="1.6" strokeLinejoin="miter">
          <path d="M5 7h8M9 7v22M5 29h8" />
          <rect x="16" y="13" width="8" height="10" />
          <circle cx="29.5" cy="18" r="3.5" />
        </g>
      )}
      {profile === "pipe" && (
        <g stroke="currentColor" strokeWidth="1.6">
          <circle cx="18" cy="18" r="11" />
          <circle cx="18" cy="18" r="6.8" strokeOpacity="0.6" />
        </g>
      )}
      {profile === "sheet" && (
        <g stroke="currentColor" strokeWidth="1.6">
          <polygon points="5,14 18,8 31,14 18,20" fill="currentColor" fillOpacity="0.1" />
          <polyline points="5,20 18,26 31,20" strokeOpacity="0.7" />
          <polyline points="5,26 18,32 31,26" strokeOpacity="0.45" />
        </g>
      )}
      {profile === "beam" && (
        <g stroke="currentColor" strokeWidth="1.6" strokeLinejoin="miter">
          <path d="M8 7h20v4H20v14h8v4H8v-4h8V11H8V7Z" fill="currentColor" fillOpacity="0.14" />
        </g>
      )}
      {profile === "rod" && (
        <g stroke="currentColor" strokeWidth="1.6">
          <rect x="7" y="7" width="8.5" height="8.5" />
          <rect x="20.5" y="7" width="8.5" height="8.5" />
          <circle cx="11.25" cy="24.75" r="4.25" />
          <rect x="20.5" y="20.5" width="8.5" height="8.5" />
        </g>
      )}
    </svg>
  );
}

/**
 * Clean asymmetric stepped steel bar emblem for colour-blocked headers and CTAs.
 * No decorative continuous spinning or pulsing.
 */
export function ChromaticBeamEmblem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 48"
      fill="none"
      aria-hidden="true"
      className={cn("h-10 w-auto shrink-0", className)}
    >
      <rect x="0" y="6" width="52" height="10" fill="currentColor" fillOpacity="0.92" />
      <rect x="28" y="19" width="64" height="10" fill="currentColor" fillOpacity="0.56" />
      <rect x="56" y="32" width="64" height="10" fill="currentColor" fillOpacity="0.28" />
    </svg>
  );
}
