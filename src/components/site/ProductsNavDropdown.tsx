import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import { footerProductLinks } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type Props = {
  /** Transparent hero-overlay mode (white text) vs solid surface mode (ink text). */
  clear: boolean;
};

/**
 * Compact desktop dropdown for the Products destination.
 *
 * Uses only existing verified catalogue search links from `site-config.ts`
 * (no invented categories, no extra backend fetches on the homepage).
 * Supports hover (with intent/leave grace delays), click/touch toggle,
 * full keyboard navigation (ArrowDown, ArrowUp, Home, End, Escape),
 * outside-pointer dismissal, and focus-leave closing.
 */
export function ProductsNavDropdown({ clear }: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuId = useId();
  const location = useRouterState({ select: (s) => s.location });
  const isProductsActive = location.pathname.startsWith("/products");

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closeMenu = useCallback(
    (restoreFocus = false) => {
      clearTimers();
      setOpen(false);
      if (restoreFocus) triggerRef.current?.focus();
    },
    [clearTimers],
  );

  // Close when route or query changes.
  useEffect(() => {
    closeMenu(false);
  }, [location.pathname, location.searchStr, closeMenu]);

  // Clean up timers on unmount.
  useEffect(() => clearTimers, [clearTimers]);

  // Close on outside click or Escape key.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        closeMenu(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, closeMenu]);

  const handleMouseEnter = () => {
    clearTimers();
    openTimerRef.current = setTimeout(() => setOpen(true), 80);
  };

  const handleMouseLeave = () => {
    clearTimers();
    closeTimerRef.current = setTimeout(() => setOpen(false), 160);
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      closeMenu(false);
    }
  };

  const focusItem = (index: number) => {
    const items = itemRefs.current.filter(Boolean) as HTMLAnchorElement[];
    if (!items.length) return;
    const wrapped = (index + items.length) % items.length;
    items[wrapped]?.focus();
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        requestAnimationFrame(() => focusItem(0));
      } else {
        focusItem(0);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        requestAnimationFrame(() => focusItem(-1));
      } else {
        focusItem(itemRefs.current.filter(Boolean).length - 1);
      }
    }
  };

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = itemRefs.current.filter(Boolean) as HTMLAnchorElement[];
    const currentIndex = items.indexOf(document.activeElement as HTMLAnchorElement);
    if (currentIndex === -1) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusItem(currentIndex + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusItem(currentIndex - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusItem(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusItem(items.length - 1);
    }
  };

  const setItemRef = (index: number) => (el: HTMLAnchorElement | null) => {
    itemRefs.current[index] = el;
  };

  return (
    <div
      ref={containerRef}
      className="relative flex items-center"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onBlur={handleBlur}
    >
      <div className="relative flex items-center">
        <Link
          to="/products"
          aria-current={isProductsActive ? "page" : undefined}
          className={cn(
            "relative inline-flex h-10 items-center whitespace-nowrap rounded-sm pl-3 pr-1 text-sm font-semibold transition-colors duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2",
            clear
              ? "text-white hover:text-white/85 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
              : "text-foreground hover:text-brand focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            isProductsActive && (clear ? "text-white" : "text-brand"),
          )}
        >
          Products
        </Link>
        <button
          ref={triggerRef}
          type="button"
          aria-label="Toggle product categories menu"
          aria-expanded={open}
          aria-haspopup="menu"
          aria-controls={menuId}
          onClick={() => setOpen((prev) => !prev)}
          onKeyDown={handleTriggerKeyDown}
          className={cn(
            "inline-flex h-10 w-6 items-center justify-center rounded-sm transition-colors duration-[var(--duration-fast)] cursor-pointer focus-visible:outline-none focus-visible:ring-2",
            clear
              ? "text-white/85 hover:text-white focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
              : "text-muted-foreground hover:text-brand focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            open && (clear ? "text-white" : "text-brand"),
          )}
        >
          <ChevronDown
            className={cn(
              "size-3.5 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:transition-none",
              open && "rotate-180",
            )}
            aria-hidden
          />
        </button>

        {/* Active hairline indicator spanning label + chevron */}
        {isProductsActive && (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-x-3 bottom-1 h-[2px]",
              clear ? "bg-white" : "bg-brand-steel",
            )}
          />
        )}
      </div>

      {/* Dropdown panel */}
      <div
        id={menuId}
        role="menu"
        aria-label="Product categories"
        aria-hidden={!open}
        onKeyDown={handleMenuKeyDown}
        className={cn(
          "absolute left-1/2 top-full z-50 w-[460px] -translate-x-1/2 pt-2 transition-[opacity,transform,visibility] duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:transition-none",
          open
            ? "visible pointer-events-auto translate-y-0 opacity-100"
            : "invisible pointer-events-none -translate-y-1 opacity-0",
        )}
      >
        <div className="grid grid-cols-[1.2fr_1fr] overflow-hidden rounded-lg border border-border bg-surface-elevated text-foreground shadow-lg">
          {/* Verified product range shortcuts */}
          <div className="p-3">
            <p className="px-2.5 pb-1.5 pt-1 text-xs font-semibold text-muted-foreground">
              Browse by Range
            </p>
            <ul className="space-y-0.5">
              {footerProductLinks.map((item, idx) => (
                <li key={item.q}>
                  <Link
                    ref={setItemRef(idx)}
                    role="menuitem"
                    to="/products"
                    search={{ q: item.q }}
                    onClick={() => closeMenu(false)}
                    className="group flex min-h-10 items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-sm font-medium text-foreground transition-colors duration-[var(--duration-instant)] hover:bg-surface-sunken hover:text-brand focus-visible:bg-surface-sunken focus-visible:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <span>{item.label}</span>
                    <ChevronRight
                      className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 group-hover:text-brand motion-reduce:transition-none"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Catalogue summary & direct actions */}
          <div className="flex flex-col justify-between border-l border-border bg-surface-sunken/70 p-4">
            <div>
              <p className="font-display text-sm font-bold text-foreground">Product Catalogue</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Steel pipes, sheets, structural beams and bars supplied for construction and
                industrial projects.
              </p>
            </div>
            <div className="mt-4 space-y-2 border-t border-border pt-3">
              <Link
                ref={setItemRef(footerProductLinks.length)}
                role="menuitem"
                to="/products"
                onClick={() => closeMenu(false)}
                className="flex min-h-9 items-center justify-between gap-2 rounded-sm px-1 text-xs font-semibold text-brand transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>View all products</span>
                <ArrowRight className="size-3.5 shrink-0" aria-hidden />
              </Link>
              <Link
                ref={setItemRef(footerProductLinks.length + 1)}
                role="menuitem"
                to="/"
                hash="contact"
                onClick={() => closeMenu(false)}
                className="flex min-h-9 items-center justify-between gap-2 rounded-sm px-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Request a quote</span>
                <ArrowRight className="size-3.5 shrink-0" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
