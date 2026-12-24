import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { NavItem } from "@/lib/site-config";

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

  const active =
    item.to === "/products"
      ? location.pathname.startsWith("/products")
      : location.pathname === "/" && (item.hash ?? "") === (location.hash ?? "");

  return (
    <Link
      to={item.to}
      hash={item.hash}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={[className, active ? activeClassName : undefined].filter(Boolean).join(" ")}
    >
      {children ?? item.label}
    </Link>
  );
}
