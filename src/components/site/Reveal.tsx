import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** delay in ms */
  delay?: number;
  as?: "div" | "section" | "li" | "article";
}

/**
 * Progressive-enhancement viewport reveal.
 *
 * Content renders visibly by default (including SSR and no-JS visitors).
 * Only elements positioned below the initial viewport fold animate gently
 * into place when scrolled into view and `prefers-reduced-motion` is off.
 */
export function Reveal({ children, className, delay = 0, as = "div" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Never hide content already inside (or above) the initial viewport.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) return;

    setHidden(true);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHidden(false);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const Tag = as as "div";

  return (
    <Tag
      ref={ref}
      className={cn(
        "transition-[opacity,transform] duration-[560ms] ease-[var(--ease-industrial)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none",
        hidden ? "translate-y-4 opacity-0" : "translate-y-0 opacity-100",
        className,
      )}
      style={delay && !hidden ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
