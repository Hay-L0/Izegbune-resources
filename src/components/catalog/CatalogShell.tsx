import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";

/**
 * Page frame shared by every catalogue state (loaded, loading, error, not
 * found) so the header and footer never disappear while content changes.
 */
export function CatalogShell({ children }: { children: ReactNode }) {
  return (
    <div className="izems-public flex min-h-screen flex-col bg-mist">
      <SiteHeader variant="solid" />
      <main id="main" className="flex-1 pt-[72px]">
        {children}
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}
