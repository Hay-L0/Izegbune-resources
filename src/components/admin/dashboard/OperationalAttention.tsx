import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Boxes,
  ClipboardList,
  FileText,
  MessageSquare,
} from "lucide-react";
import { DashboardSectionHeader } from "@/components/admin/dashboard/DashboardSectionHeader";
import { StatusIndicator, type OperationalTone } from "@/components/admin/dashboard/StatusIndicator";
import { cn } from "@/lib/utils";

type AttentionItem = {
  id: string;
  label: string;
  count: number;
  detail: string;
  to: "/admin/quotes" | "/admin/orders" | "/admin/messages" | "/admin/inventory";
  actionLabel: string;
  tone: OperationalTone;
  icon: typeof FileText;
};

export function OperationalAttention({
  pendingQuotes,
  pendingOrders,
  newMessages,
  lowStock,
  outOfStock,
}: {
  pendingQuotes: number;
  pendingOrders: number;
  newMessages: number;
  lowStock: number;
  outOfStock: number;
}) {
  const stockAlerts = lowStock + outOfStock;
  const totalAttention = pendingQuotes + pendingOrders + newMessages + stockAlerts;

  const items: AttentionItem[] = [
    {
      id: "quotes",
      label: "Pending Quotes",
      count: pendingQuotes,
      detail: pendingQuotes > 0 ? "RFQs awaiting review or pricing" : "All quote requests handled",
      to: "/admin/quotes",
      actionLabel: "Review quotes",
      tone: pendingQuotes > 0 ? "warning" : "nominal",
      icon: FileText,
    },
    {
      id: "orders",
      label: "Active Orders",
      count: pendingOrders,
      detail: pendingOrders > 0 ? "Orders in progress or transit" : "No active dispatches queued",
      to: "/admin/orders",
      actionLabel: "Track orders",
      tone: pendingOrders > 0 ? "info" : "nominal",
      icon: ClipboardList,
    },
    {
      id: "messages",
      label: "Unread Messages",
      count: newMessages,
      detail: newMessages > 0 ? "Customer enquiries awaiting reply" : "Contact inbox is clear",
      to: "/admin/messages",
      actionLabel: "Open inbox",
      tone: newMessages > 0 ? "critical" : "nominal",
      icon: MessageSquare,
    },
    {
      id: "stock",
      label: "Stock Alerts",
      count: stockAlerts,
      detail:
        stockAlerts > 0
          ? `${lowStock} low stock · ${outOfStock} out of stock`
          : "All tracked SKUs above threshold",
      to: "/admin/inventory",
      actionLabel: "Open inventory",
      tone: outOfStock > 0 ? "critical" : lowStock > 0 ? "warning" : "nominal",
      icon: Boxes,
    },
  ];

  return (
    <section aria-labelledby="section-attention" className="space-y-4">
      <DashboardSectionHeader
        index="02"
        title="Operational Attention"
        description="Priority queues and items requiring follow-up across sales, enquiries, and stock."
        action={
          <StatusIndicator
            tone={totalAttention > 0 ? "warning" : "nominal"}
            label={
              totalAttention > 0
                ? `${totalAttention} open item${totalAttention === 1 ? "" : "s"}`
                : "All queues clear"
            }
          />
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => {
          const active = item.count > 0;
          const borderAccent =
            item.tone === "critical" && active
              ? "border-l-red-500"
              : item.tone === "warning" && active
                ? "border-l-amber-500"
                : item.tone === "info" && active
                  ? "border-l-brand-steel"
                  : "border-l-emerald-500";

          return (
            <Link
              key={item.id}
              to={item.to}
              className={cn(
                "group flex flex-col justify-between rounded-lg border border-border border-l-4 bg-surface p-4 transition-colors hover:border-brand-steel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                borderAccent,
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <item.icon className="size-4 shrink-0 text-brand-steel" aria-hidden />
                    <span className="font-display text-sm font-bold text-primary">
                      {item.label}
                    </span>
                  </div>
                  <ArrowUpRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-steel"
                    aria-hidden
                  />
                </div>

                <p
                  className={cn(
                    "mt-3 font-display text-3xl font-extrabold tabular-nums",
                    item.tone === "critical" && active
                      ? "text-danger-foreground"
                      : item.tone === "warning" && active
                        ? "text-warning-foreground"
                        : item.tone === "info" && active
                          ? "text-info-foreground"
                          : "text-primary",
                  )}
                >
                  {item.count}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-2.5 text-xs font-semibold text-brand-steel group-hover:text-brand">
                <span>{item.actionLabel}</span>
                <span aria-hidden="true">→</span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
