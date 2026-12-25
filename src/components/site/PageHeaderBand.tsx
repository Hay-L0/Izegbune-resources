import { Fragment, useEffect, useRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { createScope, createTimeline, svg } from "animejs";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";

export type PageCrumb = {
  label: string;
  to?: "/" | "/about" | "/services" | "/products" | "/contact" | "/quote";
  search?: Record<string, string | undefined>;
};

type Props = {
  crumbs: PageCrumb[];
  eyebrow: string;
  title: string;
  description: string;
  surface?: "cobalt" | "mist";
  rightSlot?: ReactNode;
  children?: ReactNode;
};

/**
 * Reusable architectural PageHeaderBand across public routes.
 * Introduces each route with shadcn/ui breadcrumbs, clean 1-line kicker typography,
 * and a subtle scoped Anime.js structural datum trace.
 */
export function PageHeaderBand({
  crumbs,
  eyebrow,
  title,
  description,
  surface = "cobalt",
  rightSlot,
  children,
}: Props) {
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = headerRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scope = createScope({ root });
    scope.add(() => {
      const tl = createTimeline({
        defaults: { duration: 640, ease: "outExpo" },
      });
      tl.add(svg.createDrawable('[data-page-intro="beam"]'), {
        draw: ["0 0", "0 1"],
        duration: 760,
      }).add(
        '[data-page-intro="rule"]',
        {
          scaleX: [0, 1],
          duration: 520,
        },
        "-=480",
      );
    });

    return () => scope.revert();
  }, [title]);

  const isCobalt = surface === "cobalt";

  return (
    <section
      ref={headerRef}
      aria-labelledby="page-header-heading"
      className={cn(
        "border-b border-border py-12 sm:py-16",
        isCobalt ? "izems-chromatic-cobalt izems-chromatic-bars text-white" : "izems-chromatic-mist text-ink",
      )}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
        <Breadcrumb>
          <BreadcrumbList
            className={cn(
              "text-xs font-medium",
              isCobalt ? "text-white/70" : "text-muted-foreground",
            )}
          >
            {crumbs.map((c, idx) => {
              const isLast = idx === crumbs.length - 1;
              return (
                <Fragment key={`${c.label}-${idx}`}>
                  <BreadcrumbItem>
                    {isLast || !c.to ? (
                      <BreadcrumbPage className={isCobalt ? "font-semibold text-white" : "font-semibold text-ink"}>
                        {c.label}
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link
                          to={c.to}
                          search={c.search as never}
                          className={cn(
                            "rounded-xs transition-colors focus-visible:outline-none focus-visible:ring-2",
                            isCobalt
                              ? "text-white/75 hover:text-white focus-visible:ring-brand-sky"
                              : "text-muted-foreground hover:text-brand focus-visible:ring-ring",
                          )}
                        >
                          {c.label}
                        </Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                  {!isLast && (
                    <BreadcrumbSeparator className={isCobalt ? "text-white/40" : "text-muted-foreground/60"} />
                  )}
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="mt-6 flex items-center gap-3">
          <svg
            aria-hidden="true"
            viewBox="0 0 28 20"
            className={cn("h-5 w-7 shrink-0", isCobalt ? "text-brand-sky" : "text-brand")}
            fill="none"
          >
            <path
              data-page-intro="beam"
              d="M3 4H25M3 16H25M14 4V16"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="square"
            />
          </svg>
          <p
            className={cn(
              "text-xs font-semibold tracking-[0.04em] sm:text-[13px]",
              isCobalt ? "text-brand-sky" : "text-brand",
            )}
          >
            {eyebrow}
          </p>
        </div>

        <div
          data-page-intro="rule"
          className={cn(
            "mt-3 h-px w-full origin-left",
            isCobalt ? "bg-white/20" : "bg-border-strong/70",
          )}
        />

        <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="max-w-2xl">
            <h1
              id="page-header-heading"
              className={cn(
                "text-balance font-display text-[clamp(2rem,4vw,3.35rem)] font-extrabold leading-[1.04] tracking-[-0.03em]",
                isCobalt ? "text-white" : "text-ink",
              )}
            >
              {title}
            </h1>
            <p
              className={cn(
                "mt-3.5 max-w-[58ch] text-base leading-relaxed sm:text-[17px]",
                isCobalt ? "text-white/80" : "text-muted-foreground",
              )}
            >
              {description}
            </p>
          </div>

          {rightSlot && <div className="w-full max-w-xl lg:shrink-0">{rightSlot}</div>}
        </div>

        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}
