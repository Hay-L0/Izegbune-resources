import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import heroCampaignWide from "@/assets/images/hero_steel_campaign_wide_1798203665897.jpg";
import heroSheets from "@/assets/images/hero_steel_sheets_1798145245957.jpg";
import heroBeams from "@/assets/images/hero_structural_beams_1798145246614.jpg";
import heroBars from "@/assets/images/hero_steel_bars_1798145247707.jpg";
import heroPipes from "@/assets/hero-pipes.jpg";
import { claims, resolveClaim } from "@/lib/company-claims";
import { formatShortLocation } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import type { HomeRangeKey } from "@/lib/home-media";
import { SteelProfileMark } from "@/components/home/IndustrialGeometry";
import { cn } from "@/lib/utils";

type HeroRangeKey = "overview" | HomeRangeKey;

type HeroSpectrumSlide = {
  key: HeroRangeKey;
  shortLabel: string;
  label: string;
  caption: string;
  image: string;
  alt: string;
  position: string;
  query?: HomeRangeKey;
};

const structuralCaption =
  resolveClaim(claims.heroStructural)?.text ?? "H-beams, U-channels and angle iron.";

const SPECTRUM_SLIDES: readonly HeroSpectrumSlide[] = [
  {
    key: "overview",
    shortLabel: "Overview",
    label: "Core supply range",
    caption: "Steel pipes, hollow tubes, sheets, beams and rods stocked for project supply.",
    image: heroCampaignWide,
    alt: "Skylit steel distribution warehouse stacked with structural H-beams, round pipes and steel sheets",
    position: "center 48%",
  },
  {
    key: "pipe",
    shortLabel: "Pipes",
    label: "Steel Pipes",
    caption: "Round, square, galvanized, seamless and hollow pipe sections.",
    image: heroPipes,
    alt: "Stacked round steel pipes and square hollow sections inside a warehouse",
    position: "center 55%",
    query: "pipe",
  },
  {
    key: "sheet",
    shortLabel: "Sheets",
    label: "Steel Sheets & Plates",
    caption: "Flat plates, galvanized sheets and chequered plate stock.",
    image: heroSheets,
    alt: "Stacked galvanized steel sheets, flat plates and chequered plates on timber skids",
    position: "center 52%",
    query: "sheet",
  },
  {
    key: "beam",
    shortLabel: "Beams",
    label: "Structural Steel",
    caption: structuralCaption,
    image: heroBeams,
    alt: "Parallel stacks of hot-rolled structural steel H-beams and channels",
    position: "center 48%",
    query: "beam",
  },
  {
    key: "rod",
    shortLabel: "Bars",
    label: "Rods & Bars",
    caption: "Square rods, round bars and reinforcement steel for construction.",
    image: heroBars,
    alt: "Strapped bundles of square bars, round rods and reinforcement steel",
    position: "center 55%",
    query: "rod",
  },
];

/**
 * Chromatic Industrial Hero:
 * Asymmetric 12-column colour-field split integrating smoothly beneath `SiteHeader`.
 * - Left colour block (`izems-chromatic-cobalt`): Expressive royal-navy-to-steel gradient
 *   holding identity, editorial headline, positioning, primary CTAs, and an interactive
 *   5-mode spectrum strip.
 * - Right visual pane: Full-bleed edge architectural steel photography bathed in a
 *   controlled cobalt colour field, switching smoothly via horizontal slice wipes.
 * - Entrance choreography via GSAP architectural plane unveil (`prefers-reduced-motion` safe).
 */
export function HeroSlider() {
  const settings = useSiteSettings();
  const heroRef = useRef<HTMLElement>(null);
  const [activeKey, setActiveKey] = useState<HeroRangeKey>("overview");
  const tabId = useId();

  const activeIndex = Math.max(
    0,
    SPECTRUM_SLIDES.findIndex((s) => s.key === activeKey),
  );
  const activeSlide = SPECTRUM_SLIDES[activeIndex];

  useEffect(() => {
    const root = heroRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        motionOk: "(prefers-reduced-motion: no-preference)",
        isDesktop: "(min-width: 1024px)",
      },
      (context) => {
        const { motionOk, isDesktop } = context.conditions ?? {};
        if (!motionOk) return;

        const ctx = gsap.context(() => {
          const tl = gsap.timeline({
            defaults: { ease: "power3.out", duration: isDesktop ? 0.72 : 0.54 },
          });

          tl.from('[data-hero="colour-plane"]', {
            clipPath: isDesktop ? "inset(0 100% 0 0)" : "inset(0 0 18% 0)",
            opacity: 0.75,
            duration: isDesktop ? 0.8 : 0.58,
            ease: "power4.out",
          })
            .from(
              '[data-hero="media-plane"]',
              {
                clipPath: isDesktop ? "inset(0 0 0 10%)" : "inset(8% 0 0 0)",
                opacity: 0.35,
                duration: isDesktop ? 0.86 : 0.62,
                ease: "power3.out",
              },
              0.08,
            )
            .from(
              '[data-hero="text-step"]',
              {
                y: 16,
                opacity: 0,
                stagger: 0.075,
                duration: 0.56,
              },
              0.16,
            )
            .from(
              '[data-hero="spectrum-bar"]',
              {
                y: 12,
                opacity: 0,
                duration: 0.5,
              },
              0.36,
            );
        }, root);

        return () => ctx.revert();
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      aria-label={`${settings.name} steel and building materials`}
      className="izems-public relative overflow-hidden bg-brand-navy-darkest text-white"
    >
      {/* Top gradient scrim solely to guarantee SiteHeader white text legibility across the light-edge photograph */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-ink/75 via-ink/25 to-transparent"
      />

      <div className="grid min-h-[640px] grid-cols-1 lg:min-h-[680px] lg:h-[min(100svh,880px)] lg:grid-cols-12">
        {/* LEFT CHROMATIC COLOUR FIELD (5 cols on desktop) */}
        <div
          data-hero="colour-plane"
          className="izems-chromatic-cobalt izems-chromatic-bars relative flex flex-col justify-between px-4 pb-8 pt-24 sm:px-8 sm:pt-28 lg:col-span-6 lg:px-10 lg:pb-10 lg:pt-28 xl:col-span-5 xl:px-14"
        >
          {/* Subtle architectural cobalt glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-brand-steel/25 blur-3xl"
          />

          <div className="relative z-10 my-auto max-w-xl py-4 lg:py-0">
            <p
              data-hero="text-step"
              className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-[0.04em] text-brand-sky sm:text-[13px]"
            >
              <span className="text-white">{settings.name}</span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span>{formatShortLocation(settings.address)}</span>
            </p>

            <h1
              data-hero="text-step"
              className="mt-4 text-balance font-display text-[clamp(2.35rem,4.5vw,4.15rem)] font-extrabold leading-[0.98] tracking-[-0.032em] text-white sm:mt-5"
            >
              Premium steel,{" "}
              <span className="font-semibold text-brand-sky">supplied with</span> confidence.
            </h1>

            <p
              data-hero="text-step"
              className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-white/85 sm:mt-6 sm:text-base lg:text-[17px]"
            >
              Steel pipes, hollow tubes, sheets and structural sections supplied for construction,
              fabrication and industrial projects.
            </p>

            <div
              data-hero="text-step"
              className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center"
            >
              <Link
                to="/products"
                className="group inline-flex h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-sm bg-white px-7 text-sm font-bold text-ink shadow-md transition-[color,background-color,transform] duration-[var(--duration-fast)] hover:-translate-y-px hover:bg-brand-sky active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
              >
                <span>Explore Products</span>
                <ArrowRight
                  className="size-4 transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>

              <Link
                to="/"
                hash="contact"
                activeOptions={{ exact: true, includeHash: true }}
                className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-sm border border-brand-sky/45 bg-brand-cta px-7 text-sm font-semibold text-white shadow-sm transition-[color,background-color,border-color,transform] duration-[var(--duration-fast)] hover:-translate-y-px hover:border-brand-sky hover:bg-brand-cta-hover active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
              >
                Request a Quote
              </Link>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {settings.phones.map((p) => (
                  <a
                    key={`${p.label}-${p.href}`}
                    href={p.href}
                    className="inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm px-1.5 text-sm font-medium tabular-nums text-white/85 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky sm:justify-start"
                  >
                    <Phone className="size-4 text-brand-sky" aria-hidden />
                    <span>{p.display}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Material Range Spectrum Switcher anchored at the base of the colour field */}
          <div data-hero="spectrum-bar" className="relative z-10 mt-6 border-t border-white/15 pt-4">
            <div className="mb-2.5 flex items-center justify-between text-[11px] font-medium text-white/70">
              <span>Inspect product range</span>
              <span className="font-mono tabular-nums text-brand-sky">
                0{activeIndex + 1} / 0{SPECTRUM_SLIDES.length}
              </span>
            </div>
            <div
              role="tablist"
              aria-label="Preview steel product range"
              className="grid grid-cols-5 gap-1.5"
            >
              {SPECTRUM_SLIDES.map((slide) => {
                const selected = slide.key === activeKey;
                return (
                  <button
                    key={slide.key}
                    type="button"
                    role="tab"
                    id={`${tabId}-tab-${slide.key}`}
                    aria-selected={selected}
                    aria-controls={`${tabId}-stage`}
                    onClick={() => setActiveKey(slide.key)}
                    className={cn(
                      "relative flex min-h-10 cursor-pointer items-center justify-center rounded-sm border px-1.5 text-center text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:text-xs",
                      selected
                        ? "border-white/50 bg-white/16 text-white"
                        : "border-white/12 bg-white/[0.03] text-white/70 hover:border-white/30 hover:text-white",
                    )}
                  >
                    <span className="truncate">{slide.shortLabel}</span>
                    {selected && (
                      <motion.span
                        layoutId="hero-spectrum-active"
                        aria-hidden="true"
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        className="pointer-events-none absolute inset-x-1 -bottom-px h-[2px] bg-brand-sky"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT CHROMATIC PHOTOGRAPHIC STAGE (7 cols on desktop) */}
        <div
          id={`${tabId}-stage`}
          role="tabpanel"
          aria-labelledby={`${tabId}-tab-${activeSlide.key}`}
          data-hero="media-plane"
          className="relative min-h-[320px] overflow-hidden bg-brand-navy-darkest sm:min-h-[380px] lg:col-span-6 lg:min-h-0 xl:col-span-7"
        >
          {/* Chromatic photographic canvas with slice wipe transition */}
          <AnimatePresence mode="sync" initial={false}>
            <motion.div
              key={activeSlide.key}
              initial={{ opacity: 0, clipPath: "inset(0 0 0 8%)" }}
              animate={{ opacity: 1, clipPath: "inset(0 0 0 0%)" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <img
                src={activeSlide.image}
                alt={activeSlide.alt}
                referrerPolicy="no-referrer"
                loading={activeSlide.key === "overview" ? "eager" : "lazy"}
                fetchPriority={activeSlide.key === "overview" ? "high" : "low"}
                decoding={activeSlide.key === "overview" ? "sync" : "async"}
                style={{ objectPosition: activeSlide.position }}
                className="size-full object-cover saturate-[0.88] contrast-[1.06]"
              />
              {/* Chromatic brand blue tint + legibility scrim */}
              <div className="pointer-events-none absolute inset-0 bg-brand-navy/32 mix-blend-multiply" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-brand-navy-darkest/55 to-transparent lg:block" />
            </motion.div>
          </AnimatePresence>

          {/* Anchored specification caption strip at bottom edge of the photographic stage */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-4 border-t border-white/25 pt-5 sm:flex-row sm:items-end sm:justify-between">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeSlide.key}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-start gap-3.5"
                >
                  <SteelProfileMark
                    profile={activeSlide.key}
                    className="mt-0.5 size-8 text-brand-sky"
                  />
                  <div>
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-brand-sky">
                      {activeSlide.label}
                    </p>
                    <p className="mt-1 max-w-[44ch] text-sm font-medium leading-snug text-white sm:text-base">
                      {activeSlide.caption}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              <Link
                to="/products"
                search={activeSlide.query ? { q: activeSlide.query } : undefined}
                className="group inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start whitespace-nowrap rounded-sm border border-white/35 bg-ink/60 px-4 text-xs font-semibold text-white backdrop-blur-[4px] transition-colors hover:border-white hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky sm:self-auto sm:text-sm"
              >
                <span>
                  {activeSlide.query
                    ? `Browse ${activeSlide.label.toLowerCase()}`
                    : "Open catalogue"}
                </span>
                <ArrowUpRight
                  className="size-4 transition-transform duration-[var(--duration-fast)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
