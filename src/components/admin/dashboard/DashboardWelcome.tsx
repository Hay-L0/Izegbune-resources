import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { createScope, createTimeline, svg } from "animejs";
import {
  Boxes,
  ClipboardList,
  FileText,
  MessageSquare,
  PackagePlus,
  Tags,
} from "lucide-react";
import type { AdminOperator } from "@/lib/admin-access";
import { formatOperatorRole, getTimeGreeting } from "@/components/admin/navigation";
import { AnimatedButton } from "@/components/ui/animated-button";
import { Button } from "@/components/ui/button";

export function QuickActions() {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <AnimatedButton size="sm" variant="brand" className="h-9 px-3.5 text-xs" asChild>
        <Link to="/admin/products">
          <PackagePlus className="size-3.5" aria-hidden />
          <span>Products</span>
        </Link>
      </AnimatedButton>

      <Button variant="outline" size="sm" className="h-9 px-3 text-xs" asChild>
        <Link to="/admin/categories">
          <Tags className="size-3.5 text-brand-steel" aria-hidden />
          <span>Categories</span>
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

      <Button variant="outline" size="sm" className="h-9 px-3 text-xs" asChild>
        <Link to="/admin/messages">
          <MessageSquare className="size-3.5 text-brand-steel" aria-hidden />
          <span>Messages</span>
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

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scope = createScope({ root });
    scope.add(() => {
      const tl = createTimeline({
        defaults: { duration: 680, ease: "outExpo" },
      });
      tl.add(svg.createDrawable('[data-cmd-intro="datum"]'), {
        draw: ["0 0", "0 1"],
        duration: 820,
      }).add(
        '[data-cmd-intro="rule"]',
        {
          scaleX: [0, 1],
          duration: 520,
        },
        "-=520",
      );
    });

    return () => scope.revert();
  }, []);

  const greeting = getTimeGreeting();
  const displayName = operator?.fullName || operator?.email || "Operator";
  const roleLabel = formatOperatorRole(operator);
  const reportingDate = new Intl.DateTimeFormat("en-NG", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());

  return (
    <section
      ref={rootRef}
      aria-labelledby="cmd-welcome-heading"
      className="relative overflow-hidden rounded-lg border border-border bg-surface p-5 sm:p-7"
    >
      {/* Subtle architectural corner truss accent (SVG animated by Anime.js) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 84"
        className="pointer-events-none absolute right-0 top-0 hidden h-20 w-52 text-brand-steel/20 sm:block"
        fill="none"
      >
        <path
          data-cmd-intro="datum"
          d="M12 14H208M48 14L96 58M96 58H208M96 14V58M154 14L196 58"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
      </svg>

      <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-muted-foreground">
            <span className="font-semibold text-brand-steel">{greeting}, {displayName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{reportingDate}</span>
            <span aria-hidden="true">·</span>
            <span>Access: {roleLabel}</span>
          </div>

          <h1
            id="cmd-welcome-heading"
            className="mt-2 font-display text-2xl font-extrabold tracking-tight text-primary sm:text-[30px] sm:leading-[1.12]"
          >
            Admin Dashboard
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Overview of your products, stock levels, orders, quotes, and customer enquiries.
          </p>
        </div>

        <div className="shrink-0">
          <QuickActions />
        </div>
      </div>

      <div
        data-cmd-intro="rule"
        className="mt-5 h-px w-full origin-left bg-border"
      />
    </section>
  );
}
