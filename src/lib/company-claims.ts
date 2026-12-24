/**
 * COMPANY CLAIMS: the single place to confirm or change factual statements.
 *
 * Every statement here is something a visitor could hold IZEMS to: a statistic,
 * a certification, delivery coverage, years in business, opening hours. None of
 * them has been independently verified. They came from the original site.
 *
 * HOW IT WORKS
 *  - `verified: false` (the default): the website shows the neutral wording
 *    (`neutral`), or hides the item when `neutral` is `null`.
 *  - `verified: true`: the website shows the confirmed wording.
 *
 * HOW MANAGEMENT CONFIRMS A CLAIM
 *  1. Check it is true and can be evidenced (certificates, records, delivery log).
 *  2. Correct the wording/figure below if needed.
 *  3. Change `verified` to `true`, then redeploy.
 *
 * See CLAIMS_FOR_CONFIRMATION.md for where each claim appears on the site.
 */

export type Wording = { title: string; text: string };

export type TextClaim<T> = {
  verified: boolean;
  /** Shown only when `verified` is true. */
  confirmed: T;
  /** Shown while unverified. `null` hides the item. */
  neutral: T | null;
  /** Evidence management should check before setting verified: true. */
  needs: string;
};

export type StatClaim = {
  verified: boolean;
  value: number;
  suffix: string;
  label: string;
  needs: string;
};

/** Resolves a claim to the wording that is currently safe to publish. */
export function resolveClaim<T>(claim: TextClaim<T>): T | null {
  return claim.verified ? claim.confirmed : claim.neutral;
}

/* ------------------------- statistics strip ------------------------- */
/** Only claims with `verified: true` appear. If none do, the strip is hidden. */
export const statClaims: readonly StatClaim[] = [
  {
    verified: false,
    value: 15,
    suffix: "+",
    label: "Years of experience",
    needs: "Company registration date or business records",
  },
  {
    verified: false,
    value: 2000,
    suffix: "+",
    label: "Happy customers",
    needs: "Customer or invoice records",
  },
  {
    verified: false,
    value: 50,
    suffix: "+",
    label: "Product lines",
    needs: "Current product list",
  },
  {
    verified: false,
    value: 36,
    suffix: "",
    label: "States delivered to",
    needs: "Delivery records showing the states actually served",
  },
];

/* --------------------------- text claims ---------------------------- */

export const claims = {
  /** About section, first paragraph. */
  aboutExperience: {
    verified: false,
    confirmed: {
      title: "About",
      text: "For over a decade we have helped contractors, fabricators and developers source the right materials at the right price, backed by genuine quality and dependable delivery.",
    },
    neutral: {
      title: "About",
      text: "We help contractors, fabricators and developers source steel and building materials for their projects.",
    },
    needs: "Year the business started trading",
  },

  /** About "commitments" list and Why IZEMS #1. */
  quality: {
    verified: false,
    confirmed: {
      title: "Genuine, certified steel",
      text: "Products are sourced from trusted mills and meet industry-grade standards.",
    },
    neutral: {
      title: "Specification-led supply",
      text: "Tell us the grade, size and standard you need and we confirm what we can supply.",
    },
    needs: "Certificates / mill test reports and the named standards products meet",
  },

  /** Why IZEMS: pricing and About commitments. */
  pricing: {
    verified: false,
    confirmed: {
      title: "Fair wholesale and retail pricing",
      text: "Pricing that keeps your project budget on track, whatever the order size.",
    },
    neutral: {
      title: "Clear quotations",
      text: "Send us your quantities and we reply with pricing and availability.",
    },
    needs: "Confirmation that both wholesale and retail orders are accepted",
  },

  /** Hero slide 3, Why IZEMS, supply section, SEO text. */
  delivery: {
    verified: false,
    confirmed: {
      title: "Nationwide delivery",
      text: "Delivery to project sites and yards across Nigeria.",
    },
    neutral: {
      title: "Delivery support",
      text: "Tell us your delivery location and timeline and we confirm what is possible.",
    },
    needs: "The areas IZEMS can actually deliver to, and how delivery is arranged",
  },

  /** Why IZEMS #6. Hidden while unverified. */
  trackRecord: {
    verified: false,
    confirmed: {
      title: "Proven Track Record",
      text: "Years of dependable supply to contractors and businesses nationwide.",
    },
    neutral: null,
    needs: "Evidence of years trading and repeat business",
  },

  /** Supply section: sourcing. */
  sourcing: {
    verified: false,
    confirmed: {
      title: "Material sourcing",
      text: "Steel and building materials sourced from trusted mills.",
    },
    neutral: {
      title: "Material sourcing",
      text: "Tell us the grade and specification you need and we source against it.",
    },
    needs: "Names or types of mills and suppliers IZEMS actually buys from",
  },

  /** Contact section. Hidden while unverified. */
  workingHours: {
    verified: false,
    confirmed: { title: "Working hours", text: "Mon – Sat: 8:00am – 6:00pm" },
    neutral: null,
    needs: "Real opening hours",
  },

  /** Search-engine description and structured data. */
  seoDescription: {
    verified: false,
    confirmed: {
      title: "SEO",
      text: "Trusted supplier of premium steel pipes, structural beams and industrial building materials with reliable nationwide delivery across Nigeria.",
    },
    neutral: {
      title: "SEO",
      text: "Supplier of steel pipes, structural beams, sheets and industrial building materials in Nigeria.",
    },
    needs: "Same evidence as delivery and quality above",
  },

  /** Hero slide 2 wording about where projects are. */
  heroStructural: {
    verified: false,
    confirmed: {
      title: "Structural steel",
      text: "H-beams, U-channels and angle iron for demanding building projects across Nigeria.",
    },
    neutral: {
      title: "Structural steel",
      text: "H-beams, U-channels and angle iron for demanding building projects.",
    },
    needs: "Same evidence as delivery coverage",
  },

  /** Hero slide 3. */
  heroDelivery: {
    verified: false,
    confirmed: {
      title: "Dependable supply, delivered to your site.",
      text: "Reliable delivery and responsive support to keep your project on schedule.",
    },
    neutral: {
      title: "Supply planned around your project.",
      text: "Tell us your quantities, location and timeline and we plan supply around them.",
    },
    needs: "Same evidence as delivery coverage",
  },
} satisfies Record<string, TextClaim<Wording>>;

/** Structured data (`areaServed`) is only published once delivery is confirmed. */
export const publishAreaServed = (): boolean => claims.delivery.verified;

/**
 * The customer testimonials in Testimonials.tsx come from the original site and
 * are unconfirmed. Set to false to hide the whole section until each customer has
 * agreed to be quoted.
 */
export const showTestimonials = true;
