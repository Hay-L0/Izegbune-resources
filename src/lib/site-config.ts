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
  phones: [
    {
      label: "Primary Line",
      display: "0803 318 5040",
      href: "tel:+2348033185040",
    },
    {
      label: "Line 2",
      display: "0816 535 5768",
      href: "tel:+2348165355768",
    },
  ],
  whatsappNumber: "2348033185040",
  whatsappNumbers: [
    {
      label: "WhatsApp Line 1",
      display: "0803 318 5040",
      number: "2348033185040",
    },
    {
      label: "WhatsApp Line 2",
      display: "0901 330 8076",
      number: "2349013308076",
    },
  ],
  address: "Rose of Sharon Plaza, Ikotun, Lagos, Nigeria",
  founder: {
    name: "Engr. Francis Izegbune",
    role: "Founder & Managing Director",
  },
} as const;

export type NavItem = {
  label: string;
  /** Route destination across the IZEMS corporate website. */
  to: "/" | "/about" | "/services" | "/products" | "/contact" | "/quote";
  /** Optional section id on the target page (no leading #). */
  hash?: string;
};

export const navLinks: readonly NavItem[] = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/about" },
  { label: "Services", to: "/services" },
  { label: "Products", to: "/products" },
  { label: "Contact", to: "/contact" },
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

export function whatsappLink(
  message?: string,
  number: string = siteConfig.whatsappNumber,
  brandName: string = siteConfig.shortName,
) {
  const digits = toWhatsAppDigits(number) || siteConfig.whatsappNumber;
  const base = `https://wa.me/${digits}`;
  const text =
    message ??
    `Hello ${brandName}, I would like to make an enquiry.`;
  return `${base}?text=${encodeURIComponent(text)}`;
}

export const PUBLIC_SITE_SETTING_KEYS = [
  "owner_image_url",
  "company_name",
  "company_tagline",
  "business_email",
  "primary_phone",
  "additional_phones",
  "whatsapp_numbers",
  "business_address",
  "founder_name",
  "founder_role",
] as const;

export type PublicSiteSettingKey = (typeof PUBLIC_SITE_SETTING_KEYS)[number];

export type ResolvedPhoneEntry = {
  label: string;
  display: string;
  href: string;
};

export type ResolvedWhatsAppEntry = {
  label: string;
  display: string;
  number: string;
};

export type ResolvedSiteConfig = {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  email: string;
  phone: string;
  phoneHref: string;
  phones: ResolvedPhoneEntry[];
  additionalPhones: string[];
  whatsappNumber: string;
  whatsappNumbers: ResolvedWhatsAppEntry[];
  address: string;
  founder: {
    name: string;
    role: string;
  };
  ownerImageUrl: string | null;
};

/** Canonical digit key so `0803 318 5040` and `+234 803 318 5040` compare as identical. */
export function normalizePhoneKey(raw: string): string {
  const digits = raw.trim().replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0") && digits.length === 11) return `234${digits.slice(1)}`;
  return digits;
}

/** Normalize a phone string into a `tel:` URI (defaults local 11-digit NG numbers to +234). */
export function toTelHref(raw: string): string {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return siteConfig.phoneHref;
  if (trimmed.startsWith("+")) return `tel:+${digits}`;
  if (digits.startsWith("234") && digits.length >= 13) return `tel:+${digits}`;
  if (digits.startsWith("0") && digits.length === 11) return `tel:+234${digits.slice(1)}`;
  return `tel:${digits}`;
}

/** Normalize a WhatsApp phone string into wa.me international digits (defaults 11-digit NG 0xxx to 234xxx). */
export function toWhatsAppDigits(raw: string): string {
  const key = normalizePhoneKey(raw);
  return key || siteConfig.whatsappNumber;
}

/**
 * Parse either a JSON string array or newline/comma/semicolon-separated list of phone numbers.
 * Rejects malformed non-phone entries and deduplicates by canonical digit key.
 */
export function parsePhoneList(raw: string | null | undefined): string[] {
  if (!raw || !raw.trim()) return [];
  const trimmed = raw.trim();
  let candidates: string[] = [];

  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        candidates = parsed.map((item) => (typeof item === "string" ? item : ""));
      }
    } catch {
      candidates = trimmed.split(/[\n,;]+/);
    }
  } else {
    candidates = trimmed.split(/[\n,;]+/);
  }

  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of candidates) {
    const cleaned = item.replace(/\s+/g, " ").trim();
    if (!cleaned) continue;
    const digitCount = cleaned.replace(/\D/g, "").length;
    if (digitCount < 7 || digitCount > 15) continue;
    if (!/^[0-9+\s()-]+$/.test(cleaned)) continue;
    const key = normalizePhoneKey(cleaned);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
  }
  return result;
}

/** Derive a short uppercase wordmark if the company name changed, keeping IZEMS as fallback. */
function deriveShortName(companyName: string): string {
  if (companyName.trim().toLowerCase().startsWith("izems")) return siteConfig.shortName;
  const firstWord = companyName.trim().split(/\s+/)[0];
  return firstWord || siteConfig.shortName;
}

/**
 * Derive a compact display location (e.g. "Ikotun, Lagos") from a full street address.
 * Drops a trailing country name when more specific city/area parts exist.
 */
export function formatShortLocation(address: string): string {
  const parts = address
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return "";
  const withoutCountry =
    parts.length > 1 && /^nigeria$/i.test(parts[parts.length - 1])
      ? parts.slice(0, -1)
      : parts;
  if (withoutCountry.length >= 2) {
    return withoutCountry.slice(-2).join(", ");
  }
  return withoutCountry[0] ?? parts[0];
}

/**
 * Resolve public `site_settings` rows against static `siteConfig` defaults.
 * Guarantees every public page works seamlessly even if `site_settings` is empty or unreachable.
 */
export function resolvePublicSiteConfig(
  settings?: Record<string, string | null | undefined> | null,
): ResolvedSiteConfig {
  const map = settings && typeof settings === "object" ? settings : {};
  const asText = (value: unknown) => (typeof value === "string" ? value.trim() : "");

  const name = asText(map.company_name) || siteConfig.name;
  const tagline = asText(map.company_tagline) || siteConfig.tagline;
  const email = asText(map.business_email) || siteConfig.email;
  const address = asText(map.business_address) || siteConfig.address;
  const primaryPhoneDisplay = asText(map.primary_phone) || siteConfig.phone;
  const primaryPhoneKey = normalizePhoneKey(primaryPhoneDisplay);
  const founderName = asText(map.founder_name) || siteConfig.founder.name;
  const founderRole = asText(map.founder_role) || siteConfig.founder.role;

  const hasAdditionalKey = Object.prototype.hasOwnProperty.call(map, "additional_phones");
  const rawAdditional = hasAdditionalKey
    ? parsePhoneList(asText(map.additional_phones))
    : siteConfig.phones.slice(1).map((p) => p.display);
  const additionalPhones = rawAdditional.filter((n) => normalizePhoneKey(n) !== primaryPhoneKey);

  const phones: ResolvedPhoneEntry[] = [
    {
      label: "Primary Line",
      display: primaryPhoneDisplay,
      href: toTelHref(primaryPhoneDisplay),
    },
    ...additionalPhones.map((display, idx) => ({
      label: `Line ${idx + 2}`,
      display,
      href: toTelHref(display),
    })),
  ];

  const hasWhatsAppKey = Object.prototype.hasOwnProperty.call(map, "whatsapp_numbers");
  const parsedWhatsApp = hasWhatsAppKey ? parsePhoneList(asText(map.whatsapp_numbers)) : [];
  const whatsappDisplays =
    parsedWhatsApp.length > 0
      ? parsedWhatsApp
      : siteConfig.whatsappNumbers.map((w) => w.display);

  const whatsappNumbers: ResolvedWhatsAppEntry[] = whatsappDisplays.map((display, idx) => ({
    label: `WhatsApp Line ${idx + 1}`,
    display,
    number: toWhatsAppDigits(display),
  }));

  const ownerImageUrl = asText(map.owner_image_url) || null;

  return {
    name,
    shortName: deriveShortName(name),
    tagline,
    description: siteConfig.description,
    email,
    phone: primaryPhoneDisplay,
    phoneHref: toTelHref(primaryPhoneDisplay),
    phones,
    additionalPhones,
    whatsappNumber: whatsappNumbers[0]?.number ?? siteConfig.whatsappNumber,
    whatsappNumbers,
    address,
    founder: {
      name: founderName,
      role: founderRole,
    },
    ownerImageUrl,
  };
}

/** Resolve live site settings from TanStack Router `matches` inside any route's `head()`. */
export function getSiteSettingsFromMatches(
  matches?: ReadonlyArray<{ routeId?: string; loaderData?: unknown }>,
): ResolvedSiteConfig {
  const rootMatch = matches?.find((m) => m.routeId === "__root__");
  const data = rootMatch?.loaderData as
    | { siteSettings?: Record<string, string | null | undefined> }
    | undefined;
  return resolvePublicSiteConfig(data?.siteSettings);
}