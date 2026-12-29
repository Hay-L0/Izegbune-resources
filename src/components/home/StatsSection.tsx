import { useEffect, useRef, useState } from "react";
import { companyStats } from "@/lib/site-content";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";

function Counter({ value, suffix }: { value: number; suffix: string }) {
  // Starts at the real value so server-rendered HTML (and no-JS visitors) see
  // the true figure. The count-up only runs when the strip is still below the
  // fold on load and the visitor has not asked for reduced motion.
  const [count, setCount] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    setCount(0);
    let frame = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      const duration = 1400;
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        setCount(Math.round((1 - Math.pow(1 - progress, 3)) * value));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} aria-label={`${value.toLocaleString("en-US")}${suffix}`}>
      <span aria-hidden>
        {count.toLocaleString("en-US")}
        {suffix}
      </span>
    </span>
  );
}

export function StatsSection() {
  const settings = useSiteSettings();
  // Only management-confirmed figures are shown (see src/lib/company-claims.ts).
  if (companyStats.length === 0) return null;
  return (
    <section aria-label={`${settings.shortName} at a glance`} className="izems-public bg-brand text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <dl className="grid grid-cols-2 lg:grid-cols-4">
          {companyStats.map((stat, i) => (
            <div
              key={stat.label}
              className={
                "flex flex-col-reverse justify-end gap-1 border-white/15 px-2 py-8 sm:px-6 lg:py-10 " +
                (i % 2 === 1 ? "border-l " : "") +
                (i >= 2 ? "border-t lg:border-t-0 " : "") +
                (i > 0 ? "lg:border-l" : "")
              }
            >
              <dt className="text-sm text-white/75 sm:text-base">{stat.label}</dt>
              <dd className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                <Counter value={stat.value} suffix={stat.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
