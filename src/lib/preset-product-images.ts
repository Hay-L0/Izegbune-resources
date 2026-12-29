/**
 * Preset product images stored in `/public/products/*`.
 * Keeps seeded catalogue products displaying real photography out of the box
 * while allowing admins to replace any product's image in `/admin/products`
 * at any time (custom uploads always take precedence over presets).
 */
export const PRESET_PRODUCT_IMAGE_BY_SLUG: Record<string, string> = {
  "h-beams": "/products/h-beams.jpg",
  "round-pipes": "/products/round-pipes.jpg",
  "steel-sheets": "/products/steel-sheets.jpg",
  "reinforcement-bars-rebar": "/products/rebar.jpg",
  rebar: "/products/rebar.jpg",
  "square-pipes": "/products/square-pipes.jpg",
  "u-beams": "/products/u-beams.jpg",
  "angle-iron": "/products/angle-iron.jpg",
  "square-rods": "/products/square-rods.jpg",
  "welding-electrodes": "/products/electrodes.jpg",
  electrodes: "/products/electrodes.jpg",
  "rectangular-tubes": "/products/rectangular-tubes.jpg",
  "seamless-pipes": "/products/seamless-pipes.jpg",
  "galvanized-steel-pipes": "/products/galvanized-pipes.jpg",
  "galvanized-pipes": "/products/galvanized-pipes.jpg",
  "chequered-plates": "/products/chequered-plates.jpg",
};

/**
 * Legacy seeded `/api/public/media/products/<uuid>.jpg` paths paired 1-to-1 with
 * their matching preset file in `/public/products/*`. Any newly uploaded custom
 * image has a different path/UUID and will never match this map.
 */
const SEEDED_MEDIA_URL_TO_PRESET: Record<string, string> = {
  "/api/public/media/products/28db8303-556e-4f0e-9727-84ba1a83fddf.jpg":
    "/products/h-beams.jpg",
  "/api/public/media/products/eb355f63-9d3e-44d9-992f-5dede730f030.jpg":
    "/products/round-pipes.jpg",
  "/api/public/media/products/f721b5ae-f575-4366-aa8b-5c64b3d77c52.jpg":
    "/products/round-pipes.jpg",
  "/api/public/media/products/6c8a98de-2ec0-464c-9b88-49b8200cbfc2.jpg":
    "/products/steel-sheets.jpg",
  "/api/public/media/products/bd62f00a-17a6-4742-940b-fbf82ffac322.jpg":
    "/products/rebar.jpg",
  "/api/public/media/products/8b6751c0-9ad6-4ce6-9432-ba4e0170c9d4.jpg":
    "/products/rebar.jpg",
  "/api/public/media/products/2e61951c-9640-4e9d-a7a5-6691593ab3a4.jpg":
    "/products/square-pipes.jpg",
  "/api/public/media/products/73bb24c1-f172-44cb-90e5-11e7e104b777.jpg":
    "/products/u-beams.jpg",
  "/api/public/media/products/26e45aff-5cfc-4095-b978-a678f6c1a60c.jpg":
    "/products/angle-iron.jpg",
  "/api/public/media/products/4decf91e-dec5-4f01-b5c8-b60de2718f41.jpg":
    "/products/square-rods.jpg",
  "/api/public/media/products/4ab9d43b-ec0b-44f7-aae9-70788167852d.jpg":
    "/products/electrodes.jpg",
  "/api/public/media/products/e3751220-c585-4174-a728-d34cafeb03f1.jpg":
    "/products/rectangular-tubes.jpg",
  "/api/public/media/products/780e8c5b-bdd5-4eed-95e5-af997bddabe4.jpg":
    "/products/seamless-pipes.jpg",
  "/api/public/media/products/7097e257-defa-4379-8cdc-5538dd73a279.jpg":
    "/products/galvanized-pipes.jpg",
  "/api/public/media/products/09ea881f-6014-4911-b573-29466dee1985.jpg":
    "/products/galvanized-pipes.jpg",
  "/api/public/media/products/d0d46e45-f2cc-4b36-9eb7-9e27f5820326.jpg":
    "/products/chequered-plates.jpg",
};

export function getPresetProductImageBySlug(slug?: string | null): string | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return PRESET_PRODUCT_IMAGE_BY_SLUG[normalized] ?? null;
}

export function resolvePresetProductImage(
  imageUrl?: string | null,
  slug?: string | null,
): string | null {
  const cleaned = imageUrl?.trim();
  if (!cleaned) {
    return getPresetProductImageBySlug(slug);
  }
  const presetFromSeeded = SEEDED_MEDIA_URL_TO_PRESET[cleaned];
  if (presetFromSeeded) {
    return presetFromSeeded;
  }
  return cleaned;
}
