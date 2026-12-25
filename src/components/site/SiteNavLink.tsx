import { Link, useHydrated, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { NavItem } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type Props = {
  item: NavItem;
  className?: string;
  /** Extra classes applied when the link points at the current page/section. */
  activeClassName?: string;
  onClick?: () => void;
  children?: ReactNode;
};

/**
 * Navigation link that works from any route. Section links use the router's
 * `hash` support, so from /products they return to the homepage and scroll to
 * the section instead of becoming a dead in-page anchor.
 */
export function SiteNavLink({ item, className, activeClassName, onClick, children }: Props) {
  const hydrated = useHydrated();
  const location = useRouterState({ select: (s) => s.location });
  // Browsers never send URL fragments to the server, so only read location.hash
  // after hydration to keep SSR and initial client aria-current/class identical.
  const currentHash = hydrated ? (location.hash ?? "").replace(/^#/, "") : "";

  const active =
    item.to === "/products"
      ? location.pathname.startsWith("/products")
      : item.hash
        ? location.pathname === item.to && item.hash === currentHash
        : item.to === "/"
          ? location.pathname === "/" && !currentHash
          : location.pathname === item.to;

  return (
    <Link
      to={item.to}
      hash={item.hash}
      activeOptions={item.hash ? { exact: true, includeHash: true } : { exact: item.to === "/" }}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(className, active && activeClassName)}
    >
      {children ?? item.label}
    </Link>
  );
}
