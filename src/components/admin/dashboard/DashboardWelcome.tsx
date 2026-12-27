import { Link } from "@tanstack/react-router";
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
  const greeting = getTimeGreeting();
  const displayName = operator?.fullName || operator?.email || "Admin";
  const roleLabel = formatOperatorRole(operator);

  return (
    <section
      aria-labelledby="cmd-welcome-heading"
      className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">
          <span className="font-semibold text-brand-steel">
            {greeting}, {displayName}
          </span>
          <span aria-hidden="true"> · </span>
          <span>{roleLabel}</span>
        </p>

        <h1
          id="cmd-welcome-heading"
          className="mt-1 font-display text-2xl font-extrabold tracking-tight text-primary sm:text-[28px]"
        >
          Admin Dashboard
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Overview of your products, stock levels, orders, quotes, and messages.
        </p>
      </div>

      <div className="shrink-0">
        <QuickActions />
      </div>
    </section>
  );
}
