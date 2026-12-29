import { useEffect, useRef } from "react";
import { createScope, createTimeline, svg } from "animejs";
import ownerFallback from "@/assets/owner.jpg";
import { claims, resolveClaim } from "@/lib/company-claims";
import { formatShortLocation } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";

/**
 * Founder Introduction (`#founder`):
 * Editorial leadership opening immediately following `HeroSlider`.
 * - Section Introduction: Anime.js v5 `createScope` + `svg.createDrawable`
 *   draws a minimal structural steel section mark alongside a calibrated rule
 *   introducing the founder when the section enters view (`prefers-reduced-motion`
 *   safe; text stays immediately legible in SSR DOM without hiding behind `opacity: 0`).
 * - Composition: Asymmetric 5 / 7 editorial portrait plate paired with the
 *   founder statement and primary contact action.
 */
export function FounderSection({ ownerImage }: { ownerImage?: string }) {
  const settings = useSiteSettings();
  const sectionRef = useRef<HTMLElement>(null);
  const owner = ownerImage || settings.ownerImageUrl || ownerFallback;

  const experienceText = resolveClaim(claims.aboutExperience)?.text ?? "";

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
          </div>
        </div>
      </div>
    </section>
  );
}
