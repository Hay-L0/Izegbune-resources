import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { animate } from "animejs";
import { industries } from "@/lib/site-content";
import { industryVisuals } from "@/lib/home-media";
import { Reveal } from "@/components/site/Reveal";
import { cn } from "@/lib/utils";

export function IndustriesSection() {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelContentRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);

  const current = industries[active];
  const visual = industryVisuals[current.id];

  // Subtle compositor-only transition when switching sectors via Anime.js.
  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      return;
    }
    const el = panelContentRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const anim = animate(el, {
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 380,
      ease: "outQuart",
    });

    return () => {
      anim.cancel();
    };
  }, [active]);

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

  return (
    <section
      id="industries"
      aria-labelledby="industries-heading"
      className="izems-public bg-ink py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-xs font-medium tracking-wide text-brand-sky sm:text-[13px]">
            Industries &amp; applications
          </p>
          <h2
            id="industries-heading"
            className="mt-3 max-w-3xl text-balance font-display text-[clamp(1.9rem,3.4vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-white"
          >
            Materials for the industries that build things.
          </h2>
          <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-white/75 sm:text-lg">
            Our steel and building materials suit work across these sectors. Select one to see what
            we typically supply.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Architectural underline tabs on mobile, vertical hairline rail on desktop */}
          <div
            role="tablist"
            aria-label="Industries served"
            aria-orientation="vertical"
            className="flex gap-1 overflow-x-auto border-b border-white/15 pb-px lg:col-span-5 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-b-0 lg:pb-0"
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
                    "relative shrink-0 whitespace-nowrap border-b-2 px-4 py-3 text-left font-display text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-sky sm:text-base lg:whitespace-normal lg:border-b-0 lg:border-t lg:border-white/12 lg:px-0 lg:py-5 lg:text-xl lg:last:border-b lg:last:border-white/12",
                    isSelected
                      ? "border-brand-sky text-white"
                      : "border-transparent text-white/60 hover:text-white",
                  )}
                >
                  <span className="flex items-center gap-3.5 lg:gap-4">
                    <span
                      className={cn(
                        "hidden font-mono text-xs tabular-nums transition-colors lg:inline",
                        isSelected ? "text-brand-sky" : "text-white/35",
                      )}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1">{industry.name}</span>
                    <ArrowRight
                      className={cn(
                        "hidden size-4 shrink-0 transition-[opacity,transform] duration-[var(--duration-fast)] lg:block",
                        isSelected
                          ? "translate-x-0 text-brand-sky opacity-100"
                          : "-translate-x-1 opacity-0",
                      )}
                      aria-hidden
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active sector photography + contextual catalogue shortcut */}
          <div
            role="tabpanel"
            id={`${baseId}-panel`}
            aria-labelledby={`${baseId}-tab-${current.id}`}
            className="lg:col-span-7"
          >
            <div className="relative overflow-hidden rounded-md border border-white/12 bg-brand-navy-deep">
              <div className="relative aspect-[4/3] sm:aspect-[16/10]">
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
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/92 via-ink/35 to-transparent" />

                <div ref={panelContentRef} className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {current.name}
                  </h3>
                  <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-white/85 sm:text-base">
                    {current.text}
                  </p>
                  <Link
                    to="/products"
                    search={{ q: visual.rangeQuery }}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-brand-sky transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                  >
                    <span>Browse {visual.rangeLabel.toLowerCase()}</span>
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
