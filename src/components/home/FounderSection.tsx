import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, Phone } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { createScope, createTimeline, svg } from "animejs";
import ownerFallback from "@/assets/owner.jpg";
import { claims, resolveClaim } from "@/lib/company-claims";
import { formatShortLocation } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { cn } from "@/lib/utils";

type LeadershipTab = "stewardship" | "standards" | "office";

const LEADERSHIP_TABS: readonly { key: LeadershipTab; label: string }[] = [
  { key: "stewardship", label: "Stewardship" },
  { key: "standards", label: "Supply discipline" },
  { key: "office", label: "Direct oversight" },
];

/**
 * Founder Introduction (`#founder`):
 * Editorial leadership opening immediately following `HeroSlider`.
 * - Section Introduction: Anime.js v5 `createScope` + `svg.createDrawable`
 *   draws a minimal structural steel section mark alongside a calibrated rule
 *   introducing the founder when the section enters view (`prefers-reduced-motion`
 *   safe; text stays immediately legible in SSR DOM without hiding behind `opacity: 0`).
 * - Composition: Asymmetric 5 / 7 editorial portrait plate paired with interactive
 *   leadership statements strictly grounded in `siteConfig` and `company-claims.ts`.
 */
export function FounderSection({ ownerImage }: { ownerImage?: string }) {
  const settings = useSiteSettings();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeTab, setActiveTab] = useState<LeadershipTab>("stewardship");
  const tabId = useId();
  const owner = ownerImage || settings.ownerImageUrl || ownerFallback;

  const experienceText = resolveClaim(claims.aboutExperience)?.text ?? "";
  const qualityText = resolveClaim(claims.quality)?.text ?? "";
  const pricingText = resolveClaim(claims.pricing)?.text ?? "";

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let played = false;
    const scope = createScope({ root });

    const observer = new IntersectionObserver(
      (entries) => {
        if (played || !entries.some((e) => e.isIntersecting)) return;
        played = true;
        observer.disconnect();

        scope.add(() => {
          const tl = createTimeline({ defaults: { ease: "outExpo", duration: 680 } });
          const drawables = svg.createDrawable('[data-founder="datum-path"]');
          if (drawables.length > 0) {
            tl.add(drawables, { draw: ["0 0", "0 1"], duration: 760 }, 0);
          }
          tl.add(
            '[data-founder="intro-rule"]',
            { scaleX: [0, 1], duration: 640 },
            80,
          ).add(
            '[data-founder="intro-lead"]',
            { translateY: [10, 0], duration: 520 },
            60,
          );
        });
      },
      { threshold: 0.18 },
    );

    observer.observe(root);

    return () => {
      observer.disconnect();
      scope.revert();
    };
  }, []);

  return (
    <section
      id="founder"
      ref={sectionRef}
      aria-labelledby="founder-heading"
      className="izems-public izems-chromatic-mist border-b border-border py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
        {/* Signature Section Introduction */}
        <div className="relative border-b border-border pb-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div data-founder="intro-lead" className="flex items-center gap-3.5">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
                className="size-7 shrink-0 text-brand-steel"
              >
                <path
                  data-founder="datum-path"
                  d="M5 6h22M16 6v20M5 26h22"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="square"
                />
              </svg>
              <div>
                <p className="text-xs font-semibold tracking-[0.04em] text-brand sm:text-[13px]">
                  Leadership · Founder introduction
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  The person standing behind every quotation, specification check and dispatch.
                </p>
              </div>
            </div>

            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              {settings.founder.name} · {formatShortLocation(settings.address)}
            </p>
          </div>
          <span
            data-founder="intro-rule"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-px left-0 h-[2px] w-28 origin-left bg-brand-cta sm:w-40"
          />
        </div>

        {/* Main Asymmetric Editorial Layout */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-14 lg:grid-cols-12 lg:items-center lg:gap-14 xl:gap-16">
          {/* Portrait Composition (left 5 cols on desktop; proportional & centered below on mobile) */}
          <div className="lg:col-span-5">
            <figure className="mx-auto max-w-[380px] lg:mx-0 lg:max-w-none">
              <div className="relative overflow-hidden rounded-sm border border-border bg-brand-navy-darkest shadow-sm">
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={owner}
                    alt={`${settings.founder.name}, ${settings.founder.role} of ${settings.name}`}
                    width={640}
                    height={800}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="size-full object-cover object-top transition-transform duration-700 ease-[var(--ease-industrial)] hover:scale-[1.02]"
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/55 via-ink/15 to-transparent"
                />
              </div>

              <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border pb-3">
                <div>
                  <span className="block font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                    {settings.founder.name}
                  </span>
                  <span className="mt-0.5 block text-sm font-medium text-brand-steel">
                    {settings.founder.role}
                  </span>
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  {settings.shortName}
                </span>
              </figcaption>
            </figure>
          </div>

          {/* Editorial Statement & Interactive Leadership Focus (right 7 cols on desktop) */}
          <div className="lg:col-span-7">
            <h2
              id="founder-heading"
              className="max-w-[20ch] text-balance font-display text-[clamp(2rem,3.6vw,3.25rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink"
            >
              Commercial steel supply anchored by accountable leadership.
            </h2>

            <p className="mt-5 max-w-[58ch] text-base leading-[1.7] text-foreground/85 sm:text-lg">
              Led by {settings.founder.name}, {settings.name} works closely with builders,
              engineers, fabricators and hardware merchants to supply dependable steel and building
              materials without guesswork. {experienceText}
            </p>

            {/* Restrained Interactive Leadership Perspective Switcher */}
            <div className="mt-8 border-y border-border py-6">
              <div
                role="tablist"
                aria-label="Founder and leadership principles"
                className="flex flex-wrap gap-2"
              >
                {LEADERSHIP_TABS.map((tab) => {
                  const selected = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      id={`${tabId}-tab-${tab.key}`}
                      aria-selected={selected}
                      aria-controls={`${tabId}-panel`}
                      onClick={() => setActiveTab(tab.key)}
                      className={cn(
                        "relative min-h-10 cursor-pointer whitespace-nowrap rounded-sm border px-4 text-xs font-semibold transition-colors duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm",
                        selected
                          ? "border-brand bg-brand text-white"
                          : "border-border bg-surface text-ink/75 hover:border-brand/45 hover:text-ink",
                      )}
                    >
                      {selected && (
                        <motion.span
                          layoutId="founder-focus-indicator"
                          aria-hidden="true"
                          transition={{ type: "spring", stiffness: 420, damping: 36 }}
                          className="pointer-events-none absolute inset-x-2 -bottom-px h-[2px] bg-brand-sky"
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
                aria-labelledby={`${tabId}-tab-${activeTab}`}
                className="mt-5 min-h-[84px]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {activeTab === "stewardship" && (
                    <motion.div
                      key="stewardship"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="font-display text-base font-bold text-ink">
                        Direct personal responsibility for material orders
                      </p>
                      <p className="mt-1.5 max-w-[58ch] text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                        Every quotation request goes to a team accountable for verifying material
                        profiles, dimensions and stock readiness before terms are agreed.
                      </p>
                    </motion.div>
                  )}

                  {activeTab === "standards" && (
                    <motion.div
                      key="standards"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="font-display text-base font-bold text-ink">
                        Clarity on grades, sizing and pricing
                      </p>
                      <p className="mt-1.5 max-w-[58ch] text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                        {qualityText} {pricingText}
                      </p>
                    </motion.div>
                  )}

                  {activeTab === "office" && (
                    <motion.div
                      key="office"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="font-display text-base font-bold text-ink">
                        Based in {formatShortLocation(settings.address)} for commercial and trade buyers
                      </p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                        <MapPin className="size-4 shrink-0 text-brand-steel" aria-hidden />
                        <span>{settings.address}</span>
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Clean Action Row */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
              <Link
                to="/"
                hash="contact"
                activeOptions={{ exact: true, includeHash: true }}
                className="group inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-brand-cta px-6 text-sm font-semibold text-white shadow-xs transition-colors duration-[var(--duration-fast)] hover:bg-brand-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span>Speak with our team</span>
                <ArrowRight
                  className="size-4 transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>

              <div className="flex flex-wrap items-center gap-2.5">
                {settings.phones.map((p) => (
                  <a
                    key={`${p.label}-${p.href}`}
                    href={p.href}
                    className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-border-strong bg-surface px-4 text-sm font-semibold tabular-nums text-ink transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:justify-start"
                  >
                    <Phone className="size-4 text-brand-steel" aria-hidden />
                    <span>{p.display}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
