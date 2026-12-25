import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MessageSquarePlus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { createScope, createTimeline, svg } from "animejs";
import { homeProductCategories } from "@/lib/home-media";
import { SteelProfileMark } from "@/components/home/IndustrialGeometry";
import { cn } from "@/lib/utils";

function prefillCategoryQuote(label: string) {
  window.dispatchEvent(new CustomEvent("izems:inquiry", { detail: label }));
  const el = document.getElementById("contact");
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

/**
 * Product Discovery & Core Material Presentation (`#product-range`):
 * Deep corporate cobalt band (`izems-chromatic-cobalt izems-chromatic-bars bg-brand-navy-darkest`)
 * separating light editorial sections.
 * - Section Introduction: Anime.js v5 `svg.createDrawable` draws a schematic
 *   pipe + beam cross-section emblem alongside the opening statement.
 * - Asymmetric 5 / 7 Specimen Showcase:
 *   - Desktop (`lg+`): Vertical numbered index on the left drives a large,
 *     unencumbered photographic showcase on the right with a cleanly separated
 *     specification & action footer underneath the photograph.
 *   - Mobile (`<lg`): Touch-friendly 2x2 selector grid paired with a large 16:10
 *     photographic plate and cleanly separated action buttons.
 */
export function CatalogPromo() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeCat = homeProductCategories[activeIndex];
  const baseId = useId();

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
          const tl = createTimeline({ defaults: { ease: "outExpo", duration: 640 } });
          const markPaths = svg.createDrawable('[data-catalog="intro-mark"]');
          if (markPaths.length > 0) {
            tl.add(markPaths, { draw: ["0 0", "0 1"], duration: 760 }, 0);
          }
          tl.add(
            '[data-catalog="intro-statement"]',
            { translateX: [-10, 0], duration: 540 },
            40,
          );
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

  return (
    <section
      id="product-range"
      ref={sectionRef}
      aria-labelledby="product-range-heading"
      className="izems-public izems-chromatic-cobalt izems-chromatic-bars relative overflow-hidden bg-brand-navy-darkest py-16 text-white sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
        {/* Signature Section Introduction */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-8 lg:flex-row lg:items-end lg:pb-10">
          <div className="max-w-2xl">
            <div data-catalog="intro-statement" className="flex items-center gap-3.5">
              <svg
                viewBox="0 0 36 36"
                fill="none"
                aria-hidden="true"
                className="size-8 shrink-0 text-brand-sky"
              >
                <circle
                  data-catalog="intro-mark"
                  cx="13"
                  cy="18"
                  r="8"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  data-catalog="intro-mark"
                  d="M23 9h9v3h-3v12h3v3h-9v-3h3V12h-3V9Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
              <div>
                <p className="text-xs font-semibold tracking-[0.04em] text-brand-sky sm:text-[13px]">
                  Product showcase · Four primary material lines
                </p>
                <p className="mt-0.5 text-xs text-white/70 sm:text-sm">
                  Select a division below to inspect stock imagery and open matching items.
                </p>
              </div>
            </div>

            <h2
              id="product-range-heading"
              className="mt-5 text-balance font-display text-[clamp(2rem,3.5vw,3.15rem)] font-extrabold leading-[1.06] tracking-[-0.028em] text-white"
            >
              Core steel categories, clearly presented.
            </h2>
          </div>

          <Link
            to="/products"
            className="group inline-flex h-12 shrink-0 items-center justify-center gap-2.5 self-start whitespace-nowrap rounded-sm bg-white px-7 text-sm font-bold text-ink shadow-md transition-[color,background-color,transform] duration-[var(--duration-fast)] hover:-translate-y-px hover:bg-brand-sky active:translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy lg:self-auto"
          >
            <span>View all products</span>
            <ArrowRight
              className="size-4 transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </div>

        {/* DESKTOP / LAPTOP (lg+): Asymmetric 5 / 7 Index + Clean Separated Specimen Stage */}
        <div
          role="region"
          aria-label="Interactive steel category explorer"
          className="mt-10 hidden grid-cols-12 items-stretch gap-8 lg:grid"
        >
          {/* Left 5 cols: Editorial Material Index */}
          <div
            role="tablist"
            aria-label="Steel product divisions"
            aria-orientation="vertical"
            className="col-span-5 flex flex-col divide-y divide-white/12 border-y border-white/12"
          >
            {homeProductCategories.map((cat, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={cat.q}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${cat.q}`}
                  aria-selected={isActive}
                  aria-controls={`${baseId}-specimen`}
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  className={cn(
                    "group relative flex flex-1 cursor-pointer items-center justify-between gap-4 px-5 py-6 text-left transition-colors duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-sky",
                    isActive ? "bg-white/[0.08]" : "hover:bg-white/[0.04]",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="catalog-active-accent"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                      className="pointer-events-none absolute inset-y-3 left-0 w-[3px] bg-brand-sky"
                    />
                  )}
                  <div className="flex min-w-0 items-start gap-4">
                    <span
                      className={cn(
                        "mt-1 font-mono text-xs font-semibold tabular-nums transition-colors",
                        isActive ? "text-brand-sky" : "text-white/50 group-hover:text-white/80",
                      )}
                    >
                      {cat.index}
                    </span>
                    <div className="min-w-0">
                      <span
                        className={cn(
                          "block font-display text-xl font-extrabold tracking-[-0.02em] transition-colors xl:text-2xl",
                          isActive ? "text-white" : "text-white/78 group-hover:text-white",
                        )}
                      >
                        {cat.label}
                      </span>
                      <span className="mt-1.5 block max-w-[38ch] text-xs leading-relaxed text-white/65 xl:text-sm">
                        {cat.summary}
                      </span>
                    </div>
                  </div>
                  <SteelProfileMark
                    profile={cat.q}
                    className={cn(
                      "size-7 shrink-0 transition-colors duration-[var(--duration-fast)]",
                      isActive ? "text-brand-sky" : "text-white/40 group-hover:text-white/75",
                    )}
                  />
                </button>
              );
            })}
          </div>

          {/* Right 7 cols: Large Unencumbered Image Plate + Separated Specification & Action Bar */}
          <div
            id={`${baseId}-specimen`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${activeCat.q}`}
            className="col-span-7 flex flex-col overflow-hidden rounded-sm border border-white/18 bg-brand-navy-darkest shadow-lg"
          >
            {/* Photographic frame kept pure and readable */}
            <div className="relative aspect-[16/10] w-full flex-1 overflow-hidden">
              <AnimatePresence mode="sync" initial={false}>
                <motion.div
                  key={activeCat.q}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <img
                    src={activeCat.image}
                    alt={activeCat.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: activeCat.position }}
                    className="size-full object-cover transition-transform duration-700 ease-[var(--ease-industrial)] hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-brand-navy/15" />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Cleanly separated specification & action dock below imagery */}
            <div className="flex flex-wrap items-center justify-between gap-6 border-t border-white/15 bg-brand-navy-darkest p-6 xl:p-7">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeCat.q}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22 }}
                  className="min-w-0 flex-1"
                >
                  <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-sky">
                    Category {activeCat.index} of 0{homeProductCategories.length}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white">
                    {activeCat.label}
                  </h3>
                  <p className="mt-1.5 max-w-[46ch] text-sm leading-relaxed text-white/78">
                    {activeCat.summary}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="flex shrink-0 items-center gap-3">
                <Link
                  to="/products"
                  search={{ q: activeCat.q }}
                  className="group/btn inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-white px-5 text-sm font-bold text-ink transition-colors hover:bg-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Browse category</span>
                  <ArrowUpRight className="size-4" aria-hidden />
                </Link>
                <button
                  type="button"
                  onClick={() => prefillCategoryQuote(activeCat.label)}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-brand-sky/45 bg-brand-cta px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-cta-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <MessageSquarePlus className="size-4" aria-hidden />
                  <span>Quote</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* MOBILE & TABLET (<lg): Touch-First 2x2 Grid + Large Clean Specimen Card */}
        <div className="mt-8 lg:hidden">
          <div
            role="tablist"
            aria-label="Steel product categories"
            className="grid grid-cols-2 gap-2"
          >
            {homeProductCategories.map((cat, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={cat.q}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    "relative flex min-h-14 cursor-pointer items-center gap-3 rounded-sm border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                    selected
                      ? "border-brand-sky bg-white text-ink"
                      : "border-white/20 bg-white/[0.06] text-white hover:bg-white/10",
                  )}
                >
                  <SteelProfileMark
                    profile={cat.q}
                    className={cn("size-6 shrink-0", selected ? "text-brand" : "text-brand-sky")}
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block font-mono text-[10px] tabular-nums",
                        selected ? "text-brand-steel" : "text-brand-sky/80",
                      )}
                    >
                      {cat.index}
                    </span>
                    <span className="block truncate font-display text-sm font-bold">
                      {cat.label}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 overflow-hidden rounded-sm border border-white/20 bg-brand-navy-darkest">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeCat.q}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={activeCat.image}
                    alt={activeCat.alt}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: activeCat.position }}
                    className="size-full object-cover"
                  />
                </div>
                <div className="border-t border-white/15 p-5">
                  <p className="font-mono text-[11px] tabular-nums text-brand-sky">
                    {activeCat.index} / 0{homeProductCategories.length}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-extrabold text-white">
                    {activeCat.label}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/80">
                    {activeCat.summary}
                  </p>
                  <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                    <Link
                      to="/products"
                      search={{ q: activeCat.q }}
                      className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-white px-5 text-sm font-bold text-ink transition-colors hover:bg-brand-sky"
                    >
                      <span>Browse {activeCat.label.toLowerCase()}</span>
                      <ArrowUpRight className="size-4" aria-hidden />
                    </Link>
                    <button
                      type="button"
                      onClick={() => prefillCategoryQuote(activeCat.label)}
                      className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-brand-sky/45 bg-brand-cta px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-cta-hover"
                    >
                      <MessageSquarePlus className="size-4" aria-hidden />
                      <span>Quote this category</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
