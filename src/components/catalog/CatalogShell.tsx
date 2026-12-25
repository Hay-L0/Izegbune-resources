import type { ReactNode } from "react";
import { PublicPageShell } from "@/components/site/PublicPageShell";

/**
 * Page frame shared by every catalogue state (loaded, loading, error, not
 * found) so the header, route transitions, and footer never disappear while content changes.
 */
export function CatalogShell({ children }: { children: ReactNode }) {
  return <PublicPageShell>{children}</PublicPageShell>;
}
