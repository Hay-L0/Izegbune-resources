import { Link, useRouterState } from "@tanstack/react-router";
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
  const location = useRouterState({ select: (s) => s.location });
  const currentHash = (location.hash ?? "").replace(/^#/, "");

  const active =
    item.to === "/products"
      ? location.pathname.startsWith("/products")
      : location.pathname === "/" && (item.hash ?? "") === currentHash;

  return (
    <Link
      to={item.to}
      hash={item.hash}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(className, active && activeClassName)}
    >
      {children ?? item.label}
    </Link>
  );
}
