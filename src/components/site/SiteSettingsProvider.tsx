import { createContext, useContext, type ReactNode } from "react";
import { resolvePublicSiteConfig, type ResolvedSiteConfig } from "@/lib/site-config";

const defaultConfig = resolvePublicSiteConfig();

const SiteSettingsContext = createContext<ResolvedSiteConfig>(defaultConfig);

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
  return useContext(SiteSettingsContext);
}
