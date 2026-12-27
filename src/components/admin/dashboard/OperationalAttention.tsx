import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Boxes,
  CheckCircle2,
  ClipboardList,
  FileText,
  MessageSquare,
} from "lucide-react";
import type { AdminRoutePath } from "@/components/admin/navigation";
import { DashboardSectionHeader } from "@/components/admin/dashboard/DashboardSectionHeader";
import {
  StatusIndicator,
  type OperationalTone,
} from "@/components/admin/dashboard/StatusIndicator";
import { cn } from "@/lib/utils";

export type LowStockItem = {
  id: string;
  name: string;
  sku: string | null;
  stock_quantity: number;
  low_stock_threshold: number;
};

type AttentionEntry = {
  id: string;
  title: string;
  detail: string;
  tone: OperationalTone;
  statusLabel: string;
  to: AdminRoutePath;
  cta: string;
  icon: typeof FileText;
};

export function OperationalAttention({
  pendingQuotes,
  pendingOrders,
  newMessages,
  lowStockItems,
  unreadNotifications,
}: {
  pendingQuotes: number;
  pendingOrders: number;
  newMessages: number;
  lowStockItems: LowStockItem[];
  unreadNotifications: number;
}) {
  const outOfStockItems = lowStockItems.filter((i) => i.stock_quantity <= 0);
  const lowOnlyItems = lowStockItems.filter(
    (i) => i.stock_quantity > 0 && i.stock_quantity <= i.low_stock_threshold,
  );

  const items: AttentionEntry[] = [];

  if (outOfStockItems.length > 0) {
    const names = outOfStockItems
      .slice(0, 2)
      .map((i) => i.name)
      .join(", ");
    items.push({
      id: "out-of-stock",
      title: `${outOfStockItems.length} out-of-stock catalogue SKU${outOfStockItems.length === 1 ? "" : "s"}`,
      detail: `${names}${outOfStockItems.length > 2 ? ` +${outOfStockItems.length - 2} more` : ""} currently at zero units.`,
      tone: "critical",
      statusLabel: "Out of stock",
      to: "/admin/inventory",
      cta: "Restock SKUs",
      icon: Boxes,
    });
  }

  if (lowOnlyItems.length > 0) {
    const names = lowOnlyItems
      .slice(0, 2)
      .map((i) => `${i.name} (${i.stock_quantity})`)
      .join(", ");
    items.push({
      id: "low-stock",
      title: `${lowOnlyItems.length} product${lowOnlyItems.length === 1 ? "" : "s"} below threshold`,
      detail: `${names}${lowOnlyItems.length > 2 ? ` +${lowOnlyItems.length - 2} more` : ""} need replenishment.`,
      tone: "warning",
      statusLabel: "Low stock",
      to: "/admin/inventory",
      cta: "Update Stock",
      icon: AlertTriangle,
    });
  }

  if (pendingQuotes > 0) {
    items.push({
      id: "pending-quotes",
      title: `${pendingQuotes} quotation request${pendingQuotes === 1 ? "" : "s"} awaiting review`,
      detail: "Price requests from prospective buyers require response or status updates.",
      tone: "warning",
      statusLabel: "Action needed",
      to: "/admin/quotes",
      cta: "Review Quotes",
      icon: FileText,
    });
  }

  if (newMessages > 0) {
    items.push({
      id: "new-messages",
      title: `${newMessages} unread customer message${newMessages === 1 ? "" : "s"}`,
      detail: "New contact form submissions are waiting for sales or support follow-up.",
      tone: "info",
      statusLabel: "Unread",
      to: "/admin/messages",
      cta: "Open Inbox",
      icon: MessageSquare,
    });
  }

  if (pendingOrders > 0) {
    items.push({
      id: "pending-orders",
      title: `${pendingOrders} active order${pendingOrders === 1 ? "" : "s"} in fulfillment`,
      detail: "Track dispatch readiness and confirm delivery milestones.",
      tone: "info",
      statusLabel: "In progress",
      to: "/admin/orders",
      cta: "Manage Orders",
      icon: ClipboardList,
    });
  }

  if (unreadNotifications > 0) {
    items.push({
      id: "unread-notifications",
      title: `${unreadNotifications} unread system alert${unreadNotifications === 1 ? "" : "s"}`,
      detail: "Review recent operational notices in the notifications feed below.",
      tone: "neutral",
      statusLabel: "Unread notice",
      to: "/admin",
      cta: "View Feed",
      icon: Bell,
    });
  }

  return (
    <section aria-labelledby="section-operational-attention" className="space-y-4">
      <DashboardSectionHeader
        index="02. Operational Triage"
        title="Requires Attention"
        description="Actionable items detected from live database queues."
        action={
          <StatusIndicator
            tone={items.length > 0 ? "warning" : "nominal"}
            label={
              items.length > 0
                ? `${items.length} active item${items.length === 1 ? "" : "s"}`
                : "All queues clear"
            }
          />
        }
      />

      {items.length === 0 ? (
        <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-border bg-surface p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-success-border bg-success-surface text-success-foreground">
              <CheckCircle2 className="size-4" aria-hidden />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-primary">
                No urgent operational bottlenecks
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Stock levels are above thresholds and no pending quotes or unread inquiries are waiting.
              </p>
            </div>
          </div>
          <Link
            to="/admin/inventory"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-surface-sunken px-3 py-2 text-xs font-semibold text-primary transition-colors hover:border-border-strong hover:bg-secondary"
          >
            <span>Inspect Inventory</span>
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
          {items.map((item) => (
            <Link
              key={item.id}
              to={item.to}
              className="group flex flex-col justify-between gap-3 px-5 py-4 transition-colors hover:bg-surface-sunken/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <span
                  className={cn(
                    "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border",
                    item.tone === "critical" &&
                      "border-danger-border bg-danger-surface text-danger-foreground",
                    item.tone === "warning" &&
                      "border-warning-border bg-warning-surface text-warning-foreground",
                    item.tone === "info" &&
                      "border-info-border bg-info-surface text-info-foreground",
                    item.tone === "neutral" &&
                      "border-border bg-surface-sunken text-muted-foreground",
                  )}
                >
                  <item.icon className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <p className="font-display text-sm font-bold text-primary">
                      {item.title}
                    </p>
                    <StatusIndicator tone={item.tone} label={item.statusLabel} />
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{item.detail}</p>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-cta transition-transform duration-150 group-hover:translate-x-0.5">
                <span>{item.cta}</span>
                <ArrowUpRight className="size-3.5" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
