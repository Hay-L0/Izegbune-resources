import type { ReactNode } from "react";
import { Link, type LinkProps } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

type BaseProps = {
  children: ReactNode;
  className?: string;
};

type RouterVariant = BaseProps &
  LinkProps & {
    href?: never;
    external?: never;
  };

type AnchorVariant = BaseProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    external?: boolean;
    to?: never;
  };

export type LineHoverLinkProps = RouterVariant | AnchorVariant;

/**
 * Adapted from Vengeance UI (`@vengeanceui/line-hover-link`) using CSS rules in `src/styles.css`.
 * Delivers an architectural left-to-right underline sweep for secondary navigation and editorial links.
 */
export function LineHoverLink(props: LineHoverLinkProps) {
  if ("href" in props && props.href !== undefined) {
    const { href, external, className, children, ...rest } = props;
    return (
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className={cn(
          "izems-link-hover rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
        {...rest}
      >
        {children}
      </a>
    );
  }

  const { className, children, ...linkProps } = props as RouterVariant;
  return (
    <Link
      {...linkProps}
      className={cn(
        "izems-link-hover rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      {children}
    </Link>
  );
}
