import heroPipes from "@/assets/hero-pipes.jpg";
import heroSheets from "@/assets/images/hero_steel_sheets_1798145245957.jpg";
import heroBeams from "@/assets/images/hero_structural_beams_1798145246614.jpg";
import heroBars from "@/assets/images/hero_steel_bars_1798145247707.jpg";
import aboutBg from "@/assets/about-bg.jpg";
import type { footerProductLinks } from "@/lib/site-config";

export type HomeRangeKey = (typeof footerProductLinks)[number]["q"];

export type HomeProductCategory = {
  q: HomeRangeKey;
  index: string;
  label: string;
  summary: string;
  image: string;
  alt: string;
  position: string;
};

/**
 * Shared visual mapping for the four verified catalogue shortcuts defined in
 * `src/lib/site-config.ts` (`footerProductLinks`). No fictional categories.
 */
export const homeProductCategories: readonly HomeProductCategory[] = [
  {
    q: "pipe",
    index: "01",
    label: "Steel Pipes",
    summary: "Round, square, galvanized, seamless and hollow pipe sections.",
    image: heroPipes,
    alt: "Stacked round steel pipes and square hollow sections inside a warehouse",
    position: "center 55%",
  },
  {
    q: "sheet",
    index: "02",
    label: "Steel Sheets & Plates",
    summary: "Flat steel plates, galvanized sheets and chequered plate stock.",
    image: heroSheets,
    alt: "Neatly stacked galvanized steel sheets, flat plates and chequered plates on timber skids",
    position: "center 52%",
  },
  {
    q: "beam",
    index: "03",
    label: "Structural Steel",
    summary: "H-beams, U-beams and angle iron for frames and load-bearing work.",
    image: heroBeams,
    alt: "Parallel stacks of hot-rolled structural steel H-beams and channels inside a steel warehouse",
    position: "center 48%",
  },
  {
    q: "rod",
    index: "04",
    label: "Rods & Bars",
    summary: "Square rods, round bars and reinforcement steel for construction.",
    image: heroBars,
    alt: "Strapped bundles of square steel bars, round rods and reinforcement rebar on racking",
    position: "center 55%",
  },
];

/**
 * Sector photography paired to existing `industries` entries in `site-content.ts`.
 * Replaces the synthetic placeholder graphics on the homepage.
 */
export const industryVisuals: Record<
  string,
  { src: string; alt: string; position: string; rangeQuery: HomeRangeKey; rangeLabel: string }
> = {
  construction: {
    src: heroBeams,
    alt: "Stacked structural steel H-beams and channels ready for building frames",
    position: "center 45%",
    rangeQuery: "beam",
    rangeLabel: "Structural Steel",
  },
  infrastructure: {
    src: heroBars,
    alt: "Bundled reinforcement bars and solid steel rods for civil works",
    position: "center 58%",
    rangeQuery: "rod",
    rangeLabel: "Rods & Bars",
  },
  manufacturing: {
    src: heroSheets,
    alt: "Flat steel sheets and plates organized on skids for production facilities",
    position: "center 52%",
    rangeQuery: "sheet",
    rangeLabel: "Steel Sheets & Plates",
  },
  fabrication: {
    src: aboutBg,
    alt: "Heavy steel coils and industrial mill hall",
    position: "center 55%",
    rangeQuery: "pipe",
    rangeLabel: "Steel Pipes",
  },
  engineering: {
    src: heroPipes,
    alt: "Round and hollow steel pipe sections in warehouse racking",
    position: "75% 45%",
    rangeQuery: "pipe",
    rangeLabel: "Steel Pipes",
  },
  "industrial-development": {
    src: heroBeams,
    alt: "Large-volume structural steel section stacks in an industrial warehouse",
    position: "25% 50%",
    rangeQuery: "beam",
    rangeLabel: "Structural Steel",
  },
};
