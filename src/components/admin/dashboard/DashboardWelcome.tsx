import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { createScope, createTimeline, svg } from "animejs";
import { Boxes, ClipboardList, FileText, PackagePlus } from "lucide-react";
import type { AdminOperator } from "@/lib/admin-access";
import { formatOperatorRole, getTimeGreeting } from "@/components/admin/navigation";
import { Button } from "@/components/ui/button";

export function QuickActions() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="brand" className="h-9 px-3.5 text-xs" asChild>
        <Link to="/admin/products">
          <PackagePlus className="size-3.5" aria-hidden />
          <span>Products</span>
        </Link>
      </Button>

      <Button variant="outline" size="sm" className="h-9 px-3 text-xs" asChild>
        <Link to="/admin/inventory">
          <Boxes className="size-3.5 text-brand-steel" aria-hidden />
          <span>Inventory</span>
        </Link>
      </Button>

      <Button variant="outline" size="sm" className="h-9 px-3 text-xs" asChild>
        <Link to="/admin/orders">
          <ClipboardList className="size-3.5 text-brand-steel" aria-hidden />
          <span>Orders</span>
        </Link>
      </Button>

      <Button variant="outline" size="sm" className="h-9 px-3 text-xs" asChild>
        <Link to="/admin/quotes">
          <FileText className="size-3.5 text-brand-steel" aria-hidden />
          <span>Quotes</span>
        </Link>
      </Button>
    </div>
  );
}

export function DashboardWelcome({
  operator,
}: {
  operator?: AdminOperator | null;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const greeting = getTimeGreeting();
  const displayName = operator?.fullName || operator?.email || "Admin";
  const roleLabel = formatOperatorRole(operator);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scope = createScope({ root }).add(() => {
      const paths = root.querySelectorAll<SVGGeometryElement>("[data-truss-line]");
      if (!paths.length) return;
      createTimeline({ defaults: { ease: "outCubic" } }).add(svg.createDrawable(paths), {
        draw: ["0 0", "0 1"],
        duration: 950,
        delay: (_el, i) => (i ?? 0) * 55,
      });
    });

    return () => scope.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      aria-labelledby="cmd-welcome-heading"
      className="relative overflow-hidden rounded-lg border border-border bg-surface px-5 py-5 sm:px-6 sm:py-6"
    >
      {/* Subtle architectural steel truss accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 120"
        fill="none"
        className="pointer-events-none absolute -right-4 top-0 hidden h-full w-72 text-brand-steel/20 sm:block"
      >
        <path
          data-truss-line
          d="M20 20H340M20 100H340"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          data-truss-line
          d="M20 20L80 100L140 20L200 100L260 20L320 100"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          data-truss-line
          d="M20 100L80 20L140 100L200 20L260 100L320 20"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.7"
        />
        <path
          data-truss-line
          d="M80 20V100M140 20V100M200 20V100M260 20V100"
          stroke="currentColor"
          strokeWidth="0.9"
          opacity="0.55"
        />
      </svg>

      <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-brand-steel">
            IZEMS Command Centre · {roleLabel}
          </p>

          <h1
            id="cmd-welcome-heading"
            className="mt-1 font-display text-2xl font-extrabold tracking-tight text-primary sm:text-[28px]"
          >
            {greeting}, {displayName}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Overview of your products, stock levels, orders, quotes, and messages.
          </p>
        </div>

        <div className="shrink-0">
          <QuickActions />
        </div>
      </div>
    </section>
  );
}
