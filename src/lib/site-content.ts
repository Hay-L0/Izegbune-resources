/**
 * Static marketing content for the corporate homepage.
 *
 * Factual claims (statistics, certifications, delivery coverage, years in
 * business) live in src/lib/company-claims.ts so they can be confirmed in one place.
 */
import { claims, resolveClaim, statClaims } from "@/lib/company-claims";

/** Statistics strip: only figures management has confirmed (see company-claims.ts). */
export const companyStats = statClaims.filter((s) => s.verified);

/** About section list. Wording switches between confirmed and neutral automatically. */
export const commitments = [claims.quality, claims.pricing, claims.delivery]
  .map((c) => resolveClaim(c))
  .filter((c): c is { title: string; text: string } => c !== null);

export const industries = [
  {
    id: "construction",
    name: "Construction",
    text: "Rebar, H-beams, U-beams and angle iron for building frames, foundations and slabs.",
  },
  {
    id: "infrastructure",
    name: "Infrastructure",
    text: "Structural sections, plates and pipes for large public and utility works.",
  },
  {
    id: "manufacturing",
    name: "Manufacturing",
    text: "Sheets, plates, tubes and bar stock for production lines and plant.",
  },
  {
    id: "fabrication",
    name: "Fabrication",
    text: "Square and rectangular tubes, rods, angle iron and welding electrodes for workshops.",
  },
  {
    id: "engineering",
    name: "Engineering",
    text: "Seamless and galvanized pipes and structural sections to the grades engineers specify.",
  },
  {
    id: "industrial-development",
    name: "Industrial Development",
    text: "Steel and building materials in the volumes factories, warehouses and estates need.",
  },
] as const;
