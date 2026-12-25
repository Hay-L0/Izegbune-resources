import { useEffect, useRef, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { motion } from "motion/react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";

type Props = {
  children: ReactNode;
  headerVariant?: "overlay" | "solid";
};

/**
 * Shared layout frame for public multi-page routes (/about, /services, /contact, /quote, /products, legal).
 * Preserves immediate SSR visibility (`initial={false}`) while delivering a subtle directional settle on client route changes.
 */
export function PublicPageShell({ children, headerVariant = "solid" }: Props) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isFirstMount = useRef(true);

  useEffect(() => {
    isFirstMount.current = false;
  }, []);

  return (
    <div className="izems-public flex min-h-screen flex-col bg-background">
      <SiteHeader variant={headerVariant} />
      <main id="main" className={headerVariant === "solid" ? "flex-1 pt-16 lg:pt-[72px]" : "flex-1"}>
        <motion.div
          key={pathname}
          initial={isFirstMount.current ? false : { opacity: 0.92, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}
