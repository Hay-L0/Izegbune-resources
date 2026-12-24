/**
 * Architectural steel-frame drafting overlay inspired by structural flanges,
 * webs, and mill alignment datums. Purely compositor-friendly geometry
 * orchestrated by Anime.js in HeroSlider.
 *
 * All elements render visibly at rest so SSR, no-JS, and reduced-motion
 * visitors always see a complete, crisp structural composition.
 */
export function HeroStructuralAssembly() {
  return (
    <div
      aria-hidden="true"
      className="izems-hero-datum-lines pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Top horizontal steel flange datum spanning the editorial canvas */}
      <div
        data-beam="flange-top"
        className="absolute inset-x-0 top-[72px] hidden h-px origin-left bg-white/12 lg:block"
      />

      {/* Secondary inset structural rail aligned to the content column */}
      <div
        data-beam="flange-mid"
        className="absolute left-0 top-[42%] hidden h-px w-20 origin-left bg-brand-sky/35 xl:block"
      />

      {/* Primary vertical web datum separating text zone and media edge (desktop) */}
      <div
        data-beam="web-seam"
        className="absolute inset-y-0 left-1/2 hidden w-px origin-top bg-white/18 lg:block"
      />

      {/* Precision SVG elevation frame anchored behind the typography margin */}
      <svg
        viewBox="0 0 640 600"
        fill="none"
        preserveAspectRatio="xMinYMid slice"
        className="absolute inset-0 hidden h-full w-full lg:block lg:w-1/2"
      >
        {/* Subtle outer structural bay outline */}
        <line
          data-beam="grid-h"
          x1="48"
          y1="140"
          x2="592"
          y2="140"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
          style={{ transformBox: "fill-box", transformOrigin: "left center" }}
        />
        <line
          data-beam="grid-h"
          x1="48"
          y1="520"
          x2="592"
          y2="520"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
          style={{ transformBox: "fill-box", transformOrigin: "right center" }}
        />

        {/* Quiet vertical column axis */}
        <line
          data-beam="grid-v"
          x1="48"
          y1="112"
          x2="48"
          y2="548"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth="1"
          style={{ transformBox: "fill-box", transformOrigin: "center top" }}
        />

        {/* Minimal registration crosshairs at structural intersections */}
        <g data-beam="tick" stroke="rgba(165,204,240,0.45)" strokeWidth="1">
          <line x1="42" y1="140" x2="54" y2="140" />
          <line x1="48" y1="134" x2="48" y2="146" />
        </g>
        <g data-beam="tick" stroke="rgba(255,255,255,0.24)" strokeWidth="1">
          <line x1="42" y1="520" x2="54" y2="520" />
          <line x1="48" y1="514" x2="48" y2="526" />
        </g>

        {/* Restrained I-beam section elevation mark (upper-right of left panel) */}
        <g
          data-beam="section-mark"
          transform="translate(534 116)"
          stroke="rgba(165,204,240,0.28)"
          strokeWidth="1"
        >
          <rect x="0" y="0" width="28" height="4" fill="rgba(165,204,240,0.08)" />
          <rect x="11" y="4" width="6" height="20" fill="rgba(165,204,240,0.06)" />
          <rect x="0" y="24" width="28" height="4" fill="rgba(165,204,240,0.08)" />
        </g>
      </svg>

      {/* Bottom structural datum corner tick on the left canvas */}
      <div
        data-beam="flange-accent"
        className="absolute bottom-0 left-0 h-[2px] w-28 origin-left bg-brand-steel sm:w-44"
      />
    </div>
  );
}
