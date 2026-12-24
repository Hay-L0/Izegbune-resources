import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, X, Phone, MessageCircle } from "lucide-react";
import logo from "@/assets/izems-logo.png";
import { navLinks, siteConfig, whatsappLink } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { SiteNavLink } from "@/components/site/SiteNavLink";

type Props = {
  /**
   * "overlay" sits transparently over the homepage hero and turns solid on
   * scroll. "solid" is used on the catalogue and other pages.
   */
  variant?: "overlay" | "solid";
};

export function SiteHeader({ variant = "solid" }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const clear = variant === "overlay" && !scrolled && !open;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-lg"
      >
        Skip to content
      </a>
      <header
        className={cn(
          "izems-public fixed inset-x-0 top-0 z-50 transition-colors duration-300",
          clear
            ? "border-b border-transparent bg-transparent"
            : "border-b border-alloy/40 bg-white/95 shadow-[0_1px_0_rgba(11,31,58,0.04)] backdrop-blur",
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-3"
            aria-label={`${siteConfig.name} home`}
          >
            <img
              src={logo}
              alt=""
              width={48}
              height={48}
              className="size-12 rounded-md bg-white object-contain p-0.5 shadow-sm"
            />
            <span
              className={cn(
                "hidden font-display text-[15px] font-extrabold leading-tight tracking-tight transition-colors sm:block",
                clear ? "text-white" : "text-ink",
              )}
            >
              IZEMS
              <span
                className={cn(
                  "block text-xs font-medium tracking-normal transition-colors",
                  clear ? "text-white/75" : "text-ink/60",
                )}
              >
                Global Resources Ltd
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => {
              const isProducts = link.to === "/products";
              return (
                <SiteNavLink
                  key={link.label}
                  item={link}
                  className={cn(
                    "relative rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel",
                    clear ? "text-white/90 hover:text-white" : "text-ink/80 hover:text-brand",
                    isProducts &&
                      "font-semibold after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-steel",
                  )}
                  activeClassName={clear ? "text-white" : "text-brand"}
                />
              );
            })}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <a
              href={siteConfig.phoneHref}
              className={cn(
                "hidden items-center gap-2 text-sm font-medium transition-colors xl:flex",
                clear ? "text-white/90 hover:text-white" : "text-ink/80 hover:text-brand",
              )}
            >
              <Phone className="size-4" aria-hidden />
              {siteConfig.phone}
            </a>
            <Link
              to="/"
              hash="contact"
              className="inline-flex h-10 items-center rounded-md bg-steel px-5 text-sm font-semibold text-white transition-colors hover:bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
            >
              Request a Quote
            </Link>
          </div>

          <button
            type="button"
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel lg:hidden",
              clear ? "text-white" : "text-ink",
            )}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        <div
          id="mobile-menu"
          className={cn(
            "overflow-hidden border-alloy/40 bg-white transition-[max-height] duration-300 motion-reduce:transition-none lg:hidden",
            open ? "max-h-[32rem] border-t" : "max-h-0",
          )}
          // Keep collapsed links out of the tab order.
          {...(open ? {} : { inert: true })}
        >
          <nav aria-label="Mobile" className="flex flex-col px-4 pb-5 pt-2">
            {navLinks.map((link) => {
              const isProducts = link.to === "/products";
              return (
                <SiteNavLink
                  key={link.label}
                  item={link}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex min-h-12 items-center justify-between border-b border-alloy/30 px-1 text-base font-medium text-ink",
                    isProducts && "font-semibold text-brand",
                  )}
                  activeClassName="text-brand"
                />
              );
            })}
            <Link
              to="/"
              hash="contact"
              onClick={() => setOpen(false)}
              className="mt-4 inline-flex h-12 items-center justify-center rounded-md bg-steel text-base font-semibold text-white"
            >
              Request a Quote
            </Link>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <a
                href={siteConfig.phoneHref}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-alloy/60 text-sm font-medium text-ink"
              >
                <Phone className="size-4" aria-hidden /> Call
              </a>
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-alloy/60 text-sm font-medium text-ink"
              >
                <MessageCircle className="size-4" aria-hidden /> WhatsApp
              </a>
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}
