import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Boxes,
  ClipboardList,
  FileText,
  Mail,
  MessageSquare,
  Users,
} from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { DashboardSectionHeader } from "@/components/admin/dashboard/DashboardSectionHeader";
import { StatusIndicator } from "@/components/admin/dashboard/StatusIndicator";
import { cn } from "@/lib/utils";

export type OverviewMetricsData = {
  products: number;
  activeProducts: number;
  categories: number;
  orders: number;
  pendingOrders: number;
  completedOrders: number;
  quotesTotal: number;
  pendingQuotes: number;
  approvedQuotes: number;
  rejectedQuotes: number;
  newMessages: number;
  subscribers: number;
  inventoryItems: number;
  lowStock: number;
  outOfStock: number;
  healthyStock: number;
  customers: number;
};

export function DashboardMetrics({ data }: { data: OverviewMetricsData }) {
  const trackedTotal = Math.max(data.inventoryItems, 1);
  const healthyPct = Math.round((data.healthyStock / trackedTotal) * 100);
  const lowPct = Math.round((data.lowStock / trackedTotal) * 100);
  const outPct = Math.max(0, 100 - healthyPct - lowPct);

  return (
    <section aria-labelledby="section-business-metrics" className="space-y-4">
      <DashboardSectionHeader
        index="01. Business Snapshot"
        title="Operational Metrics"
        description="Live figures computed directly from catalogue inventory, quotation requests, orders, and customer records."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Focal Dark Steel-Cobalt Panel: Catalogue & Inventory Readiness */}
        <div className="izems-chromatic-cobalt izems-chromatic-bars flex flex-col justify-between rounded-lg border border-brand-navy p-6 text-white lg:col-span-5">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-md border border-white/15 bg-white/10">
                  <Boxes className="size-4 text-[var(--brand-sky)]" aria-hidden />
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-white">
                    Catalogue &amp; Stock Readiness
                  </p>
                  <p className="text-xs text-white/70">
                    {data.categories} categories · {data.activeProducts} active listings
                  </p>
                </div>
              </div>
              <Link
                to="/admin/inventory"
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-sky)]"
              >
                <span>Inventory</span>
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            </div>

            <div className="mt-6 flex items-baseline gap-3">
              <p className="font-display text-4xl font-extrabold tracking-tight text-white tabular-nums sm:text-5xl">
                <AnimatedNumber value={data.products} />
              </p>
              <span className="text-sm font-medium text-white/75">
                total catalogue SKU{data.products === 1 ? "" : "s"}
              </span>
            </div>

            {/* Real proportional stock readiness bar */}
            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-xs text-white/75">
                <span>Stock Availability Distribution</span>
                <span className="font-mono tabular-nums">
                  {data.inventoryItems > 0 ? `${healthyPct}% healthy` : "No SKUs tracked"}
                </span>
              </div>
              <div
                aria-label="Stock readiness breakdown bar"
                className="flex h-2 w-full overflow-hidden rounded-xs bg-white/15"
              >
                {data.inventoryItems > 0 && (
                  <>
                    {data.healthyStock > 0 && (
                      <div
                        style={{ width: `${healthyPct}%` }}
                        className="h-full bg-emerald-400 transition-all duration-300"
                      />
                    )}
                    {data.lowStock > 0 && (
                      <div
                        style={{ width: `${lowPct}%` }}
                        className="h-full bg-amber-400 transition-all duration-300"
                      />
                    )}
                    {data.outOfStock > 0 && (
                      <div
                        style={{ width: `${outPct}%` }}
                        className="h-full bg-red-400 transition-all duration-300"
                      />
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-4">
            <div className="pr-3">
              <p className="text-[11px] font-medium text-white/65">In Stock</p>
              <p className="mt-1 font-mono text-lg font-bold text-emerald-300 tabular-nums">
                {data.healthyStock}
              </p>
            </div>
            <div className="px-3">
              <p className="text-[11px] font-medium text-white/65">Low Stock</p>
              <p className="mt-1 font-mono text-lg font-bold text-amber-300 tabular-nums">
                {data.lowStock}
              </p>
            </div>
            <div className="pl-3">
              <p className="text-[11px] font-medium text-white/65">Out of Stock</p>
              <p className="mt-1 font-mono text-lg font-bold text-red-300 tabular-nums">
                {data.outOfStock}
              </p>
            </div>
          </div>
        </div>

        {/* Right Operational Grid (Asymmetric 2x2 structure with varied rhythm) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          {/* Quotations Pipeline */}
          <Link
            to="/admin/quotes"
            className="group flex flex-col justify-between rounded-lg border border-border bg-surface p-5 transition-colors hover:border-brand-steel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-brand-steel" aria-hidden />
                <span className="font-display text-sm font-bold text-primary">
                  Quotations Pipeline
                </span>
              </div>
              <ArrowUpRight
                className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-steel"
                aria-hidden
              />
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-3">
              <div>
                <p className="font-display text-3xl font-extrabold text-primary tabular-nums">
                  <AnimatedNumber value={data.pendingQuotes} />
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Awaiting review</p>
              </div>
              <StatusIndicator
                tone={data.pendingQuotes > 0 ? "warning" : "nominal"}
                label={data.pendingQuotes > 0 ? "Pending review" : "Queue clear"}
              />
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs tabular-nums text-muted-foreground">
              <span>Total: {data.quotesTotal}</span>
              <span>Approved: {data.approvedQuotes}</span>
              <span>Closed: {data.rejectedQuotes}</span>
            </div>
          </Link>

          {/* Orders Fulfillment */}
          <Link
            to="/admin/orders"
            className="group flex flex-col justify-between rounded-lg border border-border bg-surface p-5 transition-colors hover:border-brand-steel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="size-4 text-brand-steel" aria-hidden />
                <span className="font-display text-sm font-bold text-primary">
                  Orders Fulfillment
                </span>
              </div>
              <ArrowUpRight
                className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-steel"
                aria-hidden
              />
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-3">
              <div>
                <p className="font-display text-3xl font-extrabold text-primary tabular-nums">
                  <AnimatedNumber value={data.orders} />
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Logged orders</p>
              </div>
              <StatusIndicator
                tone={data.pendingOrders > 0 ? "info" : "neutral"}
                label={data.pendingOrders > 0 ? `${data.pendingOrders} in progress` : "No active orders"}
              />
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs tabular-nums text-muted-foreground">
              <span>In transit / active: {data.pendingOrders}</span>
              <span>Delivered / paid: {data.completedOrders}</span>
            </div>
          </Link>

          {/* Customer Inquiries */}
          <Link
            to="/admin/messages"
            className="group flex flex-col justify-between rounded-lg border border-border bg-surface p-5 transition-colors hover:border-brand-steel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="size-4 text-brand-steel" aria-hidden />
                <span className="font-display text-sm font-bold text-primary">
                  Customer Inquiries
                </span>
              </div>
              <ArrowUpRight
                className="size-4 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-steel"
                aria-hidden
              />
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-3">
              <div>
                <p
                  className={cn(
                    "font-display text-3xl font-extrabold tabular-nums",
                    data.newMessages > 0 ? "text-brand-cta" : "text-primary",
                  )}
                >
                  <AnimatedNumber value={data.newMessages} />
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">Unread contact messages</p>
              </div>
              <StatusIndicator
                tone={data.newMessages > 0 ? "info" : "nominal"}
                label={data.newMessages > 0 ? "Needs reply" : "Inbox clear"}
              />
            </div>

            <div className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
              Direct submissions from the Contact Us &amp; Sales inquiry page.
            </div>
          </Link>

          {/* Audience & Accounts Split Strip */}
          <div className="flex flex-col justify-between rounded-lg border border-border bg-surface-sunken/70 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-sm font-bold text-primary">
                Audience &amp; Accounts
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">Directory</span>
            </div>

            <div className="mt-4 grid grid-cols-2 divide-x divide-border">
              <Link
                to="/admin/newsletter"
                className="group pr-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground group-hover:text-primary">
                  <Mail className="size-3.5 text-brand-steel" aria-hidden />
                  <span>Subscribers</span>
                </div>
                <p className="mt-2 font-display text-2xl font-extrabold text-primary tabular-nums">
                  <AnimatedNumber value={data.subscribers} />
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">Active mailing list</p>
              </Link>

              <Link
                to="/admin/users"
                className="group pl-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground group-hover:text-primary">
                  <Users className="size-3.5 text-brand-steel" aria-hidden />
                  <span>Customers</span>
                </div>
                <p className="mt-2 font-display text-2xl font-extrabold text-primary tabular-nums">
                  <AnimatedNumber value={data.customers} />
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">Registered portals</p>
              </Link>
            </div>

            <div className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
              Manage mailing lists or review customer access permissions.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
