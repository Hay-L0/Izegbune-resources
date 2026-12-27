import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import aboutBg from "@/assets/about-bg.jpg";
import { claims, resolveClaim } from "@/lib/company-claims";
import { homeProductCategories } from "@/lib/home-media";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { cn } from "@/lib/utils";

type FocusKey = "positioning" | "sourcing" | "location";

const FOCUS_TABS: readonly { key: FocusKey; label: string }[] = [
  { key: "positioning", label: "What we supply" },
  { key: "sourcing", label: "How orders work" },
  { key: "location", label: "Office & desk" },
];

/**
 * Company Introduction (`#about`):
 * Clean crisp white canvas (`bg-surface`) creating calm visual contrast between
 * the sky-mist `FounderSection` above and deep-cobalt `CatalogPromo` below.
 * - Section Introduction: Motion hairline accent expansion (`scaleX: 0 -> 1`)
 *   and restrained typographic settle introducing IZEMS's business identity.
 * - Body: Side-by-side warehouse coil photography plate paired with an interactive
 *   company dossier highlighting verified supply ranges and verified claims.
 */
export function AboutSection() {
  const settings = useSiteSettings();
  const sectionRef = useRef<HTMLElement>(null);
  const [focusKey, setFocusKey] = useState<FocusKey>("positioning");
  const tabId = useId();

  const aboutText = resolveClaim(claims.aboutExperience)?.text;
  const sourcingText = resolveClaim(claims.sourcing)?.text;
  const pricingText = resolveClaim(claims.pricing)?.text;
  const deliveryText = resolveClaim(claims.delivery)?.text;

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from('[data-about-photo="settle"]', {
          scale: 1.05,
          duration: 0.95,
          ease: "power2.out",
          scrollTrigger: {
            trigger: '[data-about-photo="settle"]',
            start: "top 86%",
            once: true,
          },
        });
      }, root);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="about-heading"
      className="izems-public border-b border-border bg-surface py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
        {/* Signature Section Introduction */}
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <motion.div
            initial={{ y: 8 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3.5"
          >
            <motion.span
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="h-[2px] w-10 origin-left bg-brand-cta"
            />
            <div>
              <p className="text-xs font-semibold tracking-[0.04em] text-brand sm:text-[13px]">
                Company identity · {settings.name}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Steel stockists and commercial building material suppliers.
              </p>
            </div>
          </motion.div>

          <Link
            to="/products"
            className="group inline-flex items-center gap-1.5 self-start text-xs font-semibold text-brand transition-colors hover:text-brand-cta sm:self-auto sm:text-sm"
          >
            <span>Open full product catalogue</span>
            <ArrowUpRight
              className="size-4 transition-transform duration-[var(--duration-fast)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>

        {/* Upper Broadsheet Identity Statement */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-12 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <h2
              id="about-heading"
              className="max-w-[19ch] text-balance font-display text-[clamp(2rem,3.6vw,3.35rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink"
            >
              Steel and building materials, supplied by people who know the trade.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-[1.68] text-foreground/85 sm:text-lg">
              {settings.name} supplies structural sections, pipes, sheets and bars to active
              sites, fabrication workshops and resellers. {aboutText}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/"
                hash="contact"
                activeOptions={{ exact: true, includeHash: true }}
                className="group inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-brand px-6 text-sm font-semibold text-white transition-colors duration-[var(--duration-fast)] hover:bg-brand-navy-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span>Work with us</span>
                <ArrowRight
                  className="size-4 transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
              <Link
                to="/products"
                className="inline-flex h-11 items-center justify-center whitespace-nowrap rounded-sm border border-border-strong bg-surface px-6 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                Browse catalogue
              </Link>
            </div>
          </div>
        </div>

        {/* Lower Tier: Warehouse Visual Plate + Interactive Commercial Dossier */}
        <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:mt-14 lg:grid-cols-12 lg:gap-8">
          {/* Warehouse photography plate (6 cols) */}
          <div className="relative overflow-hidden rounded-sm border border-border bg-brand-navy-darkest lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden lg:h-full lg:min-h-[390px]">
              <img
                data-about-photo="settle"
                src={aboutBg}
                alt="Industrial steel coils inside a steel distribution warehouse"
                width={1120}
                height={700}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="size-full object-cover object-center will-change-transform"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-brand-navy/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white sm:bottom-6 sm:left-6 sm:right-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-brand-sky">
                  Core stock divisions
                </p>
                <p className="mt-1 max-w-[42ch] text-sm font-medium text-white/90 sm:text-base">
                  Pipes, hollow tubes, galvanized plates, structural beams, rods and electrodes.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Business Dossier (6 cols) */}
          <div className="flex flex-col justify-between rounded-sm border border-border bg-surface-sunken/55 p-5 sm:p-7 lg:col-span-6">
            <div>
              <div
                role="tablist"
                aria-label="IZEMS company details"
                className="grid grid-cols-3 gap-1 rounded-sm border border-border bg-surface p-1"
              >
                {FOCUS_TABS.map((tab) => {
                  const selected = focusKey === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      id={`${tabId}-tab-${tab.key}`}
                      aria-selected={selected}
                      aria-controls={`${tabId}-panel`}
                      onClick={() => setFocusKey(tab.key)}
                      className={cn(
                        "relative min-h-10 cursor-pointer truncate rounded-[3px] px-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-[13px]",
                        selected ? "text-white" : "text-muted-foreground hover:text-ink",
                      )}
                    >
                      {selected && (
                        <motion.span
                          layoutId="about-focus-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 36 }}
                          aria-hidden="true"
                          className="absolute inset-0 rounded-[3px] bg-brand"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div
                id={`${tabId}-panel`}
                role="tabpanel"
                aria-labelledby={`${tabId}-tab-${focusKey}`}
                className="mt-6 min-h-[146px]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {focusKey === "positioning" && (
                    <motion.div
                      key="positioning"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-2.5"
                    >
                      <h3 className="font-display text-lg font-bold text-ink">
                        Organised around construction and fabrication schedules
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                        Rather than sending teams to separate merchants for beams, flat sheets and
                        pipes, IZEMS consolidates structural profiles, hollow sections and bars into
                        single clear quotations.
                      </p>
                    </motion.div>
                  )}

                  {focusKey === "sourcing" && (
                    <motion.div
                      key="sourcing"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-2.5"
                    >
                      <h3 className="font-display text-lg font-bold text-ink">
                        From requirement check to confirmed supply
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                        {sourcingText} {pricingText} {deliveryText}
                      </p>
                    </motion.div>
                  )}

                  {focusKey === "location" && (
                    <motion.div
                      key="location"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                      className="space-y-2.5"
                    >
                      <h3 className="font-display text-lg font-bold text-ink">
                        Ikotun trade desk and direct lines
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                        Visit us at {settings.address}, email{" "}
                        <a
                          href={`mailto:${settings.email}`}
                          className="font-medium text-brand hover:underline"
                        >
                          {settings.email}
                        </a>
                        , or call{" "}
                        {settings.phones.map((p, idx) => (
                          <span key={`${p.label}-${p.href}`}>
                            {idx > 0 && " / "}
                            <a
                              href={p.href}
                              className="font-semibold tabular-nums text-brand hover:underline"
                            >
                              {p.display}
                            </a>
                          </span>
                        ))}{" "}
                        for current stock enquiries.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Verified Category Quick Links (unboxed clean row list, zero pills) */}
            <div className="mt-6 border-t border-border pt-4">
              <p className="text-xs font-semibold text-muted-foreground">
                Verified catalogue searches
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2">
                {homeProductCategories.map((cat) => (
                  <Link
                    key={cat.q}
                    to="/products"
                    search={{ q: cat.q }}
                    className="group inline-flex min-h-9 items-center justify-between border-b border-border/70 text-xs font-semibold text-ink transition-colors hover:border-brand hover:text-brand sm:text-sm"
                  >
                    <span className="truncate">{cat.label}</span>
                    <ArrowUpRight
                      className="size-3.5 shrink-0 text-brand-steel transition-transform duration-[var(--duration-fast)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
