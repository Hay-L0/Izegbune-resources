import { claims, resolveClaim } from "@/lib/company-claims";

/**
 * Central site configuration for IZEMS Global Resources Ltd.
 * Update contact details / social links here in one place.
 */
export const siteConfig = {
  name: "IZEMS Global Resources Ltd",
  shortName: "IZEMS",
  tagline: "Premium Steel & Building Materials",
  // Wording depends on whether management has confirmed it (company-claims.ts).
  description: resolveClaim(claims.seoDescription)?.text ?? "",
  email: "francisizegbune@gmail.com",
  phone: "0803 318 5040",
  phoneHref: "tel:+2348033185040",
  whatsappNumber: "2348033185040",
  address: "Rose of Sharon Plaza, Ikotun, Lagos, Nigeria",
  founder: {
    name: "Engr. Francis Izegbune",
    role: "Founder & Managing Director",
  },
} as const;

export type NavItem = {
  label: string;
  /** Route the link points at. Section links live on the homepage. */
  to: "/" | "/products";
  /** Section id on the target page (no leading #). */
  hash?: string;
};

export const navLinks: readonly NavItem[] = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/", hash: "about" },
  { label: "Industries", to: "/", hash: "industries" },
  { label: "Why IZEMS", to: "/", hash: "why" },
  { label: "Products", to: "/products" },
  { label: "Contact", to: "/", hash: "contact" },
];

/**
 * Footer shortcuts into the catalogue. Each one is a live catalogue search, so
 * it always reflects what is published in the admin dashboard.
 */
export const footerProductLinks = [
  { label: "Steel Pipes", q: "pipe" },
  { label: "Steel Sheets & Plates", q: "sheet" },
  { label: "Structural Steel", q: "beam" },
  { label: "Rods & Bars", q: "rod" },
] as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${siteConfig.whatsappNumber}`;
  const text =
    message ??
    "Hello IZEMS Global Resources, I would like to make an enquiry.";
  return `${base}?text=${encodeURIComponent(text)}`;
}