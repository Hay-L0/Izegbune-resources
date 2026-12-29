import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Menu, MessageCircle, Phone } from "lucide-react";
import logo from "@/assets/izems-logo.png";
import { footerProductLinks, navLinks, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SiteNavLink } from "@/components/site/SiteNavLink";
import { ProductsNavDropdown } from "@/components/site/ProductsNavDropdown";

type Props = {
  /**
   * "overlay" sits transparently over the homepage hero and transitions to a
   * solid surface on scroll. "solid" is used on the catalogue and other pages.
   */
  variant?: "overlay" | "solid";
};

export function SiteHeader({ variant = "solid" }: Props) {
  const settings = useSiteSettings();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isProductsRoute = pathname.startsWith("/products");
  const [mobileProductsOpen, setMobileProductsOpen] = useState(isProductsRoute);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Keep mobile product ranges expanded automatically when navigating inside /products,
  // and close the drawer if navigation completes via history back/forward.
  useEffect(() => {
    setMobileOpen(false);
    if (isProductsRoute) setMobileProductsOpen(true);
  }, [pathname, isProductsRoute]);

  const clear = variant === "overlay" && !scrolled && !mobileOpen;

  const desktopLinkBase = cn(
    "relative inline-flex h-10 items-center whitespace-nowrap rounded-sm px-3 text-sm font-medium transition-colors duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2",
    clear
      ? "text-white/90 hover:text-white focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
      : "text-foreground/80 hover:text-brand focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
  );

  const desktopLinkActive = clear
    ? "font-semibold text-white after:absolute after:inset-x-3 after:bottom-1 after:h-[2px] after:bg-white"
    : "font-semibold text-brand after:absolute after:inset-x-3 after:bottom-1 after:h-[2px] after:bg-brand-steel";

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:border focus:border-border focus:bg-surface focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-foreground focus:shadow-md focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "izems-public fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-none",
          clear
            ? "border-b border-transparent bg-gradient-to-b from-ink/55 to-transparent"
            : "border-b border-border bg-surface shadow-xs",
        )}
      >
        {/* Controlled fixed height prevents layout shift when transitioning on scroll */}
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:gap-8 lg:px-8">
          {/* Zone 1: Brand Identity */}
          <Link
            to="/"
            className={cn(
              "flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm focus-visible:outline-none focus-visible:ring-2",
              clear
                ? "focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                : "focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            )}
            aria-label={`${settings.name} home`}
          >
            <img
              src={logo}
              alt=""
              width={40}
              height={40}
              className={cn(
                "size-9 shrink-0 rounded-sm bg-white object-contain p-0.5 lg:size-10",
                !clear && "border border-border/80",
              )}
            />
            <span
              className={cn(
                "font-display text-base font-extrabold leading-none tracking-tight transition-colors duration-[var(--duration-fast)]",
                clear ? "text-white" : "text-ink",
              )}
            >
              {settings.shortName}
            </span>
          </Link>

          {/* Zone 2: Primary Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden min-w-0 items-center justify-center gap-0.5 lg:flex xl:gap-1"
          >
            {navLinks.map((link) =>
              link.to === "/products" ? (
                <ProductsNavDropdown key={link.label} clear={clear} />
              ) : (
                <SiteNavLink
                  key={link.label}
                  item={link}
                  className={desktopLinkBase}
                  activeClassName={desktopLinkActive}
                />
              ),
            )}
          </nav>

          {/* Zone 3: Business Actions & Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <a
              href={settings.phoneHref}
              className={cn(
                "hidden items-center gap-2 whitespace-nowrap rounded-sm px-2 py-2 text-sm font-medium tabular-nums transition-colors duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 xl:inline-flex",
                clear
                  ? "text-white/90 hover:text-white focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                  : "text-foreground/80 hover:text-brand focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
              )}
            >
              <Phone className="size-4 shrink-0" aria-hidden />
              <span>{settings.phone}</span>
            </a>

            <Button
              asChild
              variant="brand"
              size="default"
              className={cn(
                "hidden whitespace-nowrap sm:inline-flex",
                clear &&
                  "focus-visible:ring-white focus-visible:ring-offset-ink",
              )}
            >
              <Link to="/quote">
                Request a Quote
              </Link>
            </Button>

            {/* Mobile / Tablet Navigation Drawer */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  className={cn(
                    "inline-flex size-11 shrink-0 items-center justify-center rounded-md border transition-colors duration-[var(--duration-fast)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 lg:hidden",
                    clear
                      ? "border-white/30 text-white hover:bg-white/10 focus-visible:ring-white"
                      : "border-border text-ink hover:bg-surface-sunken focus-visible:ring-ring",
                  )}
                >
                  <Menu className="size-5" aria-hidden />
                </button>
              </SheetTrigger>

              <SheetContent
                side="right"
                className="izems-public flex w-[min(92vw,360px)] flex-col gap-0 border-l border-border bg-surface-elevated p-0"
              >
                <SheetHeader className="border-b border-border px-5 py-4 pr-14 text-left">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={logo}
                      alt=""
                      width={36}
                      height={36}
                      className="size-9 shrink-0 rounded-sm border border-border/80 bg-white object-contain p-0.5"
                    />
                    <div>
                      <SheetTitle className="font-display text-base font-extrabold leading-tight text-ink">
                        {settings.shortName}
                      </SheetTitle>
                      <SheetDescription className="text-xs leading-tight text-muted-foreground">
                        {settings.name}
                      </SheetDescription>
                    </div>
                  </div>
                </SheetHeader>

                <nav
                  aria-label="Mobile"
                  className="flex-1 overflow-y-auto px-5 py-3"
                >
                  <ul className="divide-y divide-border">
                    {navLinks.map((link) => {
                      if (link.to === "/products") {
                        return (
                          <li key={link.label} className="py-1">
                            <div className="flex items-center">
                              <SiteNavLink
                                item={link}
                                onClick={() => setMobileOpen(false)}
                                className="flex min-h-12 flex-1 items-center text-base font-semibold text-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                                activeClassName="text-brand"
                              />
                              <button
                                type="button"
                                aria-expanded={mobileProductsOpen}
                                aria-label={
                                  mobileProductsOpen
                                    ? "Collapse product ranges"
                                    : "Expand product ranges"
                                }
                                onClick={() => setMobileProductsOpen((prev) => !prev)}
                                className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-surface-sunken hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                <ChevronDown
                                  className={cn(
                                    "size-4 transition-transform duration-[var(--duration-fast)] motion-reduce:transition-none",
                                    mobileProductsOpen && "rotate-180",
                                  )}
                                  aria-hidden
                                />
                              </button>
                            </div>

                            {mobileProductsOpen && (
                              <ul className="mb-2 mt-1 space-y-0.5 border-l border-border pl-4">
                                {footerProductLinks.map((range) => (
                                  <li key={range.q}>
                                    <Link
                                      to="/products"
                                      search={{ q: range.q }}
                                      onClick={() => setMobileOpen(false)}
                                      className="flex min-h-11 items-center rounded-sm px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-sunken hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                      {range.label}
                                    </Link>
                                  </li>
                                ))}
                                <li>
                                  <Link
                                    to="/products"
                                    onClick={() => setMobileOpen(false)}
                                    className="flex min-h-11 items-center rounded-sm px-2 text-sm font-semibold text-brand transition-colors hover:bg-surface-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  >
                                    View all products
                                  </Link>
                                </li>
                              </ul>
                            )}
                          </li>
                        );
                      }

                      return (
                        <li key={link.label}>
                          <SiteNavLink
                            item={link}
                            onClick={() => setMobileOpen(false)}
                            className="flex min-h-12 items-center text-base font-medium text-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                            activeClassName="font-semibold text-brand"
                          />
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                <div className="border-t border-border bg-surface-sunken/70 p-5">
                  <Button asChild variant="brand" size="xl" className="w-full">
                    <Link
                      to="/quote"
                      onClick={() => setMobileOpen(false)}
                    >
                      Request a Quote
                    </Link>
                  </Button>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {settings.phones.map((p) => (
                      <Button key={`${p.label}-${p.href}`} asChild variant="outline" size="default" className="h-11 w-full px-2.5 text-xs tabular-nums">
                        <a href={p.href} aria-label={`Call ${p.label}: ${p.display}`}>
                          <Phone className="size-3.5 shrink-0" aria-hidden />
                          <span>{p.display}</span>
                        </a>
                      </Button>
                    ))}
                    {settings.whatsappNumbers.map((w) => (
                      <Button key={`${w.label}-${w.number}`} asChild variant="outline" size="default" className="h-11 w-full px-2.5 text-xs tabular-nums">
                        <a
                          href={whatsappLink(undefined, w.number, settings.shortName)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${w.label}: ${w.display}`}
                        >
                          <MessageCircle className="size-3.5 shrink-0 text-whatsapp" aria-hidden />
                          <span>WA {w.display}</span>
                        </a>
                      </Button>
                    ))}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
