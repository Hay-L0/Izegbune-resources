import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { DesktopTestimonialsCarousel } from "./testimonials/DesktopTestimonialsCarousel";
import { MobileTestimonialsCards } from "./testimonials/MobileTestimonialsCards";
import { TestimonialCardBody, testimonials } from "./testimonials/testimonial-data";

type ViewportMode = "ssr" | "mobile" | "desktop";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Customer Testimonials (`#testimonials`):
 * Strictly treats mobile (`< 768px`) and desktop (`>= 768px`) as two independent views:
 * - On mobile, renders ONLY `<MobileTestimonialsCards />` (Swiper EffectCards) and removes the desktop carousel.
 * - On desktop, renders ONLY `<DesktopTestimonialsCarousel />` (elevated clockwise coverflow) and removes the mobile card stack.
 * - Initial SSR pass renders static CSS-scoped previews so SSR/client hydration matches with zero layout shift.
 */
export function Testimonials() {
  const settings = useSiteSettings();
  const sectionRef = useRef<HTMLElement>(null);
  const [viewportMode, setViewportMode] = useState<ViewportMode>("ssr");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const syncViewport = () => setViewportMode(mq.matches ? "desktop" : "mobile");
    syncViewport();
    mq.addEventListener("change", syncViewport);
    return () => mq.removeEventListener("change", syncViewport);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setPrefersReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);
    return () => mq.removeEventListener("change", syncMotion);
  }, []);

  const firstItem = testimonials[0];

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      aria-labelledby="testimonials-heading"
      aria-roledescription="carousel"
      className="izems-public izems-testimonials relative overflow-hidden border-b border-border py-16 sm:py-24 lg:py-28"
    >
      <div aria-hidden="true" className="izems-testimonials-bg" />
      <div aria-hidden="true" className="izems-testimonials-shape izems-testimonials-shape--1" />
      <div aria-hidden="true" className="izems-testimonials-shape izems-testimonials-shape--2" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center justify-center rounded-full border border-brand-navy/10 bg-surface/95 px-4 py-1.5 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-steel">
              Testimonials
            </span>
          </div>
          <h2
            id="testimonials-heading"
            className="mt-4 text-balance font-display text-[clamp(2rem,3.8vw,3.15rem)] font-extrabold leading-[1.08] tracking-[-0.028em] text-brand"
          >
            Trusted by builders across Nigeria
          </h2>
          <p className="mx-auto mt-3.5 max-w-[48ch] text-base leading-relaxed text-muted-foreground sm:text-[17px]">
            Contractors, engineers and traders rely on {settings.shortName} for genuine steel, fair
            pricing and dependable delivery.
          </p>
        </div>

        {viewportMode === "ssr" && (
          <>
            <div className="mt-10 md:hidden">
              <div className="mx-auto w-[268px] max-w-[calc(100vw-5.5rem)] rounded-2xl border border-border/80 bg-surface p-5 shadow-md sm:w-[320px] sm:p-6">
                <div className="flex h-full min-h-[308px] flex-col justify-between sm:min-h-[320px]">
                  <TestimonialCardBody item={firstItem} brandName={settings.shortName} compact />
                </div>
              </div>
            </div>
            <div className="relative mx-auto mt-10 hidden h-[420px] w-full max-w-[1320px] md:block lg:mt-12 lg:h-[450px]">
              <article
                data-spotlight="true"
                className="izems-orbit-card absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-surface md:w-[400px] md:p-7 lg:w-[540px] lg:p-9 xl:w-[560px]"
              >
                <TestimonialCardBody item={firstItem} brandName={settings.shortName} />
              </article>
            </div>
          </>
        )}

        {viewportMode === "mobile" && (
          <MobileTestimonialsCards
            brandName={settings.shortName}
            prefersReducedMotion={prefersReducedMotion}
          />
        )}

        {viewportMode === "desktop" && (
          <DesktopTestimonialsCarousel
            brandName={settings.shortName}
            prefersReducedMotion={prefersReducedMotion}
            sectionRef={sectionRef}
          />
        )}
      </div>
    </section>
  );
}
