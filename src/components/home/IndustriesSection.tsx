import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MessageSquarePlus } from "lucide-react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { animate, createScope, stagger } from "animejs";
import { industries } from "@/lib/site-content";
import { industryVisuals } from "@/lib/home-media";
import { SteelProfileMark } from "@/components/home/IndustrialGeometry";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { cn } from "@/lib/utils";

/**
 * Industries & Applications (`#industries`):
 * Cool slate `bg-surface-sunken` surface creating balanced contrast between white
 * `WhyChoose` above and sky-blue `Testimonials` below.
 * - Section Introduction: Anime.js staggered bar-meter indicator introducing the 6
 *   real industry sectors supported by IZEMS's steel range.
 * - Inverted 7 / 5 layout pairing a pointer-responsive visual stage (left) with an
 *   accessible keyboard-navigable sector selector rail (right).
 */
export function IndustriesSection() {
  const settings = useSiteSettings();
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const current = industries[active];
  const visual = industryVisuals[current.id];

  useEffect(() => {
    setHydrated(true);
  }, []);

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
          animate('[data-ind="meter-bar"]', {
            scaleY: [0.35, 1],
            duration: 460,
            delay: stagger(55),
            ease: "outExpo",
          });
        });
      },
      { threshold: 0.16 },
    );

    observer.observe(root);

    return () => {
      observer.disconnect();
      scope.revert();
    };
  }, []);

  const panX = useMotionValue(0);
  const panY = useMotionValue(0);
  const springX = useSpring(panX, { stiffness: 120, damping: 24, mass: 0.45 });
  const springY = useSpring(panY, { stiffness: 120, damping: 24, mass: 0.45 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    panX.set(nx * -10);
    panY.set(ny * -7);
  }

  function handlePointerLeave() {
    panX.set(0);
    panY.set(0);
  }

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const last = industries.length - 1;
    let target = i;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") target = i === last ? 0 : i + 1;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") target = i === 0 ? last : i - 1;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = last;
    else return;
    e.preventDefault();
    setActive(target);
    tabRefs.current[target]?.focus();
  }

  function inquireSector() {
    window.dispatchEvent(
      new CustomEvent("izems:inquiry", {
        detail: `${visual.rangeLabel} (${current.name})`,
      }),
    );
    const el = document.getElementById("contact");
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  return (
    <section
      id="industries"
      ref={sectionRef}
      aria-labelledby="industries-heading"
      className="izems-public border-b border-border bg-surface-sunken py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
        {/* Signature Section Introduction */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-border pb-6 sm:mb-12 sm:flex-row sm:items-end">
          <div className="flex items-center gap-4">
            <div aria-hidden="true" className="flex h-6 items-end gap-1">
              {industries.map((item, idx) => (
                <span
                  key={item.id}
                  data-ind="meter-bar"
                  className={cn(
                    "w-1.5 origin-bottom rounded-[1px] transition-colors duration-200",
                    idx === active ? "h-6 bg-brand-cta" : "h-3.5 bg-alloy",
                  )}
                />
              ))}
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.04em] text-brand sm:text-[13px]">
                Industries &amp; applications · Where {settings.shortName} materials are used
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Select any industry sector below to preview matching steel profiles.
              </p>
            </div>
          </div>

          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            Sector {String(active + 1).padStart(2, "0")} / 0{industries.length} · {current.name}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* RIGHT ON DESKTOP (cols 5): Heading & Interactive Sector Rail */}
          <div className="flex flex-col justify-between lg:order-2 lg:col-span-5">
            <div>
              <h2
                id="industries-heading"
                className="text-balance font-display text-[clamp(1.9rem,3.2vw,2.9rem)] font-extrabold leading-[1.08] tracking-[-0.028em] text-ink"
              >
                Materials for the industries that build things.
              </h2>
              <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-muted-foreground">
                Our steel and building materials suit active work across these six sectors. Inspect
                any sector to jump directly to relevant product lines.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Industries served"
              aria-orientation="vertical"
              className="mt-8 flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0"
            >
              {industries.map((industry, i) => {
                const isSelected = i === active;
                return (
                  <button
                    key={industry.id}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    role="tab"
                    type="button"
                    id={`${baseId}-tab-${industry.id}`}
                    aria-selected={isSelected}
                    aria-controls={`${baseId}-panel`}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setActive(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                    className={cn(
                      "relative shrink-0 cursor-pointer whitespace-nowrap rounded-sm border px-4 py-3 text-left font-display text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:flex lg:items-center lg:justify-between lg:px-5 lg:py-3.5 lg:text-base",
                      isSelected
                        ? "border-brand text-white"
                        : "border-border bg-surface text-ink/75 hover:border-brand/40 hover:text-ink",
                    )}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="industry-sector-fill"
                        aria-hidden="true"
                        transition={{ type: "spring", stiffness: 400, damping: 35 }}
                        className="pointer-events-none absolute inset-0 rounded-[3px] bg-gradient-to-r from-brand-navy to-brand-steel"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-3">
                      <span
                        className={cn(
                          "hidden font-mono text-xs tabular-nums lg:inline",
                          isSelected ? "text-brand-sky" : "text-brand-steel/70",
                        )}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{industry.name}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* LEFT ON DESKTOP (cols 7): Pointer-Responsive Chromatic Photographic Showcase */}
          <div
            role="tabpanel"
            id={`${baseId}-panel`}
            aria-labelledby={`${baseId}-tab-${current.id}`}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="relative flex flex-col overflow-hidden rounded-sm border border-border bg-brand-navy-darkest lg:order-1 lg:col-span-7"
          >
            <div className="relative aspect-[4/3] w-full flex-1 overflow-hidden sm:aspect-[16/10] lg:aspect-auto lg:min-h-[460px]">
              <motion.div
                style={hydrated ? { x: springX, y: springY } : undefined}
                className="relative size-full scale-[1.06]"
              >
                {industries.map((industry) => {
                  const itemVisual = industryVisuals[industry.id];
                  const isCurrent = industry.id === current.id;
                  return (
                    <img
                      key={industry.id}
                      src={itemVisual.src}
                      alt={isCurrent ? itemVisual.alt : ""}
                      aria-hidden={!isCurrent}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      style={{ objectPosition: itemVisual.position }}
                      className={cn(
                        "absolute inset-0 size-full object-cover transition-opacity duration-500 ease-[var(--ease-industrial)] motion-reduce:transition-none",
                        isCurrent ? "opacity-100" : "opacity-0",
                      )}
                    />
                  );
                })}
              </motion.div>

              <div className="pointer-events-none absolute inset-0 bg-brand-navy/25 mix-blend-multiply" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
            </div>

            {/* Cleanly separated specification & action bar underneath photography */}
            <div className="border-t border-white/15 bg-brand-navy-darkest p-5 text-white sm:p-7">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex items-start gap-3.5 sm:gap-4">
                    <SteelProfileMark
                      profile={visual.rangeQuery}
                      className="mt-0.5 size-8 text-brand-sky"
                    />
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                        {current.name}
                      </h3>
                      <p className="mt-1.5 max-w-[54ch] text-sm leading-relaxed text-white/80 sm:text-base">
                        {current.text}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4">
                    <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-sky">
                      Typical range · {visual.rangeLabel}
                    </span>
                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={inquireSector}
                        className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-sm text-sm font-semibold text-white/90 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
                      >
                        <MessageSquarePlus className="size-4 text-brand-sky" aria-hidden />
                        <span>Enquire</span>
                      </button>
                      <Link
                        to="/products"
                        search={{ q: visual.rangeQuery }}
                        className="group inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-sm text-sm font-semibold text-brand-sky transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
                      >
                        <span>Browse {visual.rangeLabel.toLowerCase()}</span>
                        <ArrowUpRight
                          className="size-4 transition-transform duration-[var(--duration-fast)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
