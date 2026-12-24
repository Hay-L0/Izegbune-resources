import { useId, useRef, useState } from "react";
import placeholderStructural from "@/assets/placeholder-structural.jpg";
import heroPipes from "@/assets/hero-pipes.jpg";
import placeholderSupply from "@/assets/placeholder-supply.jpg";
import aboutBg from "@/assets/about-bg.jpg";
import { industries } from "@/lib/site-content";
import { Reveal } from "@/components/site/Reveal";
import { cn } from "@/lib/utils";

// Existing project photography, cropped differently per industry. Dedicated
// photos per industry can replace these without touching anything else.
const visuals: Record<string, { src: string; position: string }> = {
  construction: { src: placeholderStructural, position: "center 40%" },
  infrastructure: { src: placeholderStructural, position: "85% 60%" },
  manufacturing: { src: aboutBg, position: "center 50%" },
  fabrication: { src: heroPipes, position: "20% 50%" },
  engineering: { src: heroPipes, position: "80% 40%" },
  "industrial-development": { src: placeholderSupply, position: "10% 85%" },
};

export function IndustriesSection() {
  const [active, setActive] = useState(0);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = industries[active];
  const visual = visuals[current.id];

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
    <section id="industries" className="izems-public bg-ink py-20 text-white sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <h2 className="max-w-3xl text-balance font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            Materials for the industries that build things.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
            Our steel and building materials suit work across these sectors. Choose one to see what
            we typically supply.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div
            role="tablist"
            aria-label="Industries served"
            aria-orientation="vertical"
            className="flex gap-2 overflow-x-auto pb-2 lg:col-span-5 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0"
          >
            {industries.map((industry, i) => (
              <button
                key={industry.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                id={`${baseId}-tab-${industry.id}`}
                aria-selected={i === active}
                aria-controls={`${baseId}-panel`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-full border px-5 py-2.5 text-left font-display text-base font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:whitespace-normal lg:rounded-none lg:border-0 lg:border-t lg:border-white/15 lg:px-0 lg:py-5 lg:text-2xl lg:last:border-b",
                  i === active
                    ? "border-white bg-white text-ink lg:bg-transparent lg:text-white"
                    : "border-white/25 text-white/60 hover:text-white lg:border-white/15",
                )}
              >
                <span className="flex items-center gap-4">
                  <span
                    aria-hidden
                    className={cn(
                      "hidden h-0.5 shrink-0 bg-steel transition-all duration-300 motion-reduce:transition-none lg:block",
                      i === active ? "w-10" : "w-0",
                    )}
                  />
                  {industry.name}
                </span>
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            id={`${baseId}-panel`}
            aria-labelledby={`${baseId}-tab-${current.id}`}
            className="lg:col-span-7"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-brand sm:aspect-[16/10]">
              <img
                key={current.id}
                src={visual.src}
                alt=""
                loading="lazy"
                className="size-full animate-[izems-fade-in_0.6s_ease] object-cover motion-reduce:animate-none"
                style={{ objectPosition: visual.position }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <h3 className="font-display text-2xl font-extrabold sm:text-3xl">{current.name}</h3>
                <p className="mt-2 max-w-lg text-base leading-relaxed text-white/85">
                  {current.text}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
