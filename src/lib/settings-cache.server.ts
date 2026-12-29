export const SETTINGS_CACHE_TTL_MS = 15_000;

let cachedSettings: { data: Record<string, string>; expiresAt: number } | null = null;
let inFlightSettings: Promise<Record<string, string>> | null = null;

export function getCachedSiteSettings(): Record<string, string> | null {
  if (cachedSettings && cachedSettings.expiresAt > Date.now()) {
    return cachedSettings.data;
  }
  return null;
}

export function getStaleSiteSettings(): Record<string, string> {
  return cachedSettings?.data ?? {};
}

export function setCachedSiteSettings(data: Record<string, string>): void {
  cachedSettings = { data, expiresAt: Date.now() + SETTINGS_CACHE_TTL_MS };
}

export function clearCachedSiteSettings(): void {
  cachedSettings = null;
  inFlightSettings = null;
}

export function getInFlightSiteSettings(): Promise<Record<string, string>> | null {
  return inFlightSettings;
}

export function setInFlightSiteSettings(promise: Promise<Record<string, string>> | null): void {
  inFlightSettings = promise;
}
