import { createContext, useContext, type ReactNode } from "react";
import { resolvePublicSiteConfig, type ResolvedSiteConfig } from "@/lib/site-config";

// Avoid calling imported helpers at module top level so circular chunk ordering
// during SSR initialization cannot crash every route on older Vite versions.
const SiteSettingsContext = createContext<ResolvedSiteConfig | null>(null);

export function SiteSettingsProvider({
  value,
  children,
}: {
  value: ResolvedSiteConfig;
  children: ReactNode;
}) {
  return (
    <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>
  );
}

export function useSiteSettings(): ResolvedSiteConfig {
  const ctx = useContext(SiteSettingsContext);
  return ctx ?? resolvePublicSiteConfig();
}
