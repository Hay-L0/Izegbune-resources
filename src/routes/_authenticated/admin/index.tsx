import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import gsap from "gsap";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import {
  ADMIN_ACCESS_QUERY_KEY,
  fetchMyAdminAccess,
} from "@/lib/admin-access";
import { humanize } from "@/lib/admin-ui";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";
import { DashboardWelcome } from "@/components/admin/dashboard/DashboardWelcome";
import {
  DashboardMetrics,
  type OverviewMetricsData,
} from "@/components/admin/dashboard/DashboardMetrics";
import {
  OperationalAttention,
  type LowStockItem,
} from "@/components/admin/dashboard/OperationalAttention";
import { AnalyticsPanel } from "@/components/admin/dashboard/AnalyticsPanel";
import {
  RecentActivity,
  type ActivityEntry,
  type NotificationEntry,
} from "@/components/admin/dashboard/RecentActivity";
import { DashboardSkeleton } from "@/components/admin/dashboard/DashboardSkeleton";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Overview,
});

function Overview() {
  const qc = useQueryClient();
  const rootRef = useRef<HTMLDivElement>(null);
  const animatedOnceRef = useRef(false);
  const [markingRead, setMarkingRead] = useState(false);

  const operatorQuery = useQuery({
    queryKey: ADMIN_ACCESS_QUERY_KEY,
    queryFn: fetchMyAdminAccess,
  });

  const overviewQuery = useQuery({
    queryKey: ["admin-overview-v4"],
    queryFn: async () => {
      const [products, categories, orders, quotes, messages, subs, customers] =
        await Promise.all([
          supabase
            .from("products")
            .select(
              "id,name,sku,status,stock_quantity,low_stock_threshold,category_id",
            ),
          supabase.from("categories").select("id,name").order("sort_order"),
          supabase
            .from("orders")
            .select("id,fulfillment_status,payment_status,created_at"),
          supabase.from("quotes").select("id,status,created_at"),
          supabase
            .from("messages")
            .select("id", { count: "exact", head: true })
            .eq("status", "new"),
          supabase
            .from("newsletter_subscribers")
            .select("id", { count: "exact", head: true })
            .eq("is_active", true),
          supabase
            .from("user_roles")
            .select("user_id", { count: "exact", head: true })
            .eq("role", "customer"),
        ]);

      const firstError =
        products.error ||
        categories.error ||
        orders.error ||
        quotes.error ||
        messages.error ||
        subs.error ||
        customers.error;
      if (firstError) throw firstError;

      const productRows = products.data ?? [];
      const categoryRows = categories.data ?? [];
      const orderRows = orders.data ?? [];
      const quoteRows = quotes.data ?? [];

      const outOfStock = productRows.filter((p) => p.stock_quantity <= 0).length;
      const lowStock = productRows.filter(
        (p) => p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold,
      ).length;
      const healthyStock = Math.max(0, productRows.length - outOfStock - lowStock);

      const lowStockItems: LowStockItem[] = productRows
        .filter((p) => p.stock_quantity <= p.low_stock_threshold)
        .sort((a, b) => a.stock_quantity - b.stock_quantity)
        .map((p) => ({
          id: p.id,
          name: p.name,
          sku: p.sku,
          stock_quantity: p.stock_quantity,
          low_stock_threshold: p.low_stock_threshold,
        }));

      const metrics: OverviewMetricsData = {
        products: productRows.length,
        activeProducts: productRows.filter((p) => p.status === "active").length,
        categories: categoryRows.length,
        orders: orderRows.length,
        pendingOrders: orderRows.filter(
          (o) =>
            o.fulfillment_status === "processing" ||
            o.fulfillment_status === "packed" ||
            o.fulfillment_status === "ready_for_dispatch" ||
            o.fulfillment_status === "shipped",
        ).length,
        completedOrders: orderRows.filter(
          (o) =>
            o.fulfillment_status === "delivered" || o.payment_status === "paid",
        ).length,
        quotesTotal: quoteRows.length,
        pendingQuotes: quoteRows.filter(
          (q) =>
            q.status === "pending" ||
            q.status === "reviewing" ||
            q.status === "awaiting_customer",
        ).length,
        approvedQuotes: quoteRows.filter(
          (q) => q.status === "approved" || q.status === "completed",
        ).length,
        rejectedQuotes: quoteRows.filter(
          (q) => q.status === "rejected" || q.status === "cancelled",
        ).length,
        newMessages: messages.count ?? 0,
        subscribers: subs.count ?? 0,
        inventoryItems: productRows.length,
        lowStock,
        outOfStock,
        healthyStock,
        customers: customers.count ?? 0,
      };

      return {
        metrics,
        lowStockItems,
        productRows,
        categoryRows,
        orderRows,
        quoteRows,
      };
    },
  });

  const activityQuery = useQuery({
    queryKey: ["admin-activity"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activity_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8);
      if (error) throw error;
      return (data ?? []) as ActivityEntry[];
    },
  });

  const notificationsQuery = useQuery({
    queryKey: ["admin-notifications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8);
      if (error) throw error;
      return (data ?? []) as NotificationEntry[];
    },
  });

  const data = overviewQuery.data;
  const isLoading = overviewQuery.isLoading;

  const quoteTrend = useMemo(() => {
    const days: { date: string; label: string; count: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({
        date: key,
        label: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
        count: 0,
      });
    }
    (data?.quoteRows ?? []).forEach((q) => {
      const key = q.created_at.slice(0, 10);
      const day = days.find((x) => x.date === key);
      if (day) day.count++;
    });
    return days;
  }, [data]);

  const orderStatusData = useMemo(() => {
    const map: Record<string, number> = {};
    (data?.orderRows ?? []).forEach((o) => {
      map[o.fulfillment_status] = (map[o.fulfillment_status] ?? 0) + 1;
    });
    return Object.entries(map).map(([status, count]) => ({
      status: humanize(status),
      count,
    }));
  }, [data]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    (data?.productRows ?? []).forEach((p) => {
      const key = p.category_id ?? "uncategorised";
      map[key] = (map[key] ?? 0) + 1;
    });
    return Object.entries(map)
      .map(([id, count]) => ({
        name:
          data?.categoryRows.find((c) => c.id === id)?.name ?? "Uncategorised",
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [data]);

  // Coordinated GSAP band entrance when dashboard content mounts
  useEffect(() => {
    if (isLoading || overviewQuery.isError || !data) return;
    if (animatedOnceRef.current) return;
    const root = rootRef.current;
    if (!root) return;

    animatedOnceRef.current = true;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-dashboard-band]", {
          y: 14,
          opacity: 0,
          duration: 0.42,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });
      }, root);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [isLoading, overviewQuery.isError, data]);

  async function markAllNotificationsRead() {
    setMarkingRead(true);
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("is_read", false);
    setMarkingRead(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    qc.invalidateQueries({ queryKey: ["admin-notifications"] });
  }

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (overviewQuery.isError || !data) {
    return (
      <div className="space-y-6">
        <DashboardWelcome operator={operatorQuery.data} />
        <ErrorState
          title="Could not load dashboard metrics"
          description="Verify your connection or operator permissions and try again."
          action={
            <Button variant="outline" onClick={() => overviewQuery.refetch()}>
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  const notifications = notificationsQuery.data ?? [];
  const unreadNotifications = notifications.filter((n) => !n.is_read).length;

  return (
    <div ref={rootRef} className="space-y-9">
      <div data-dashboard-band="">
        <DashboardWelcome operator={operatorQuery.data} />
      </div>

      <div data-dashboard-band="">
        <DashboardMetrics data={data.metrics} />
      </div>

      <div data-dashboard-band="">
        <OperationalAttention
          pendingQuotes={data.metrics.pendingQuotes}
          pendingOrders={data.metrics.pendingOrders}
          newMessages={data.metrics.newMessages}
          lowStockItems={data.lowStockItems}
          unreadNotifications={unreadNotifications}
        />
      </div>

      <div data-dashboard-band="">
        <AnalyticsPanel
          categoryData={categoryData}
          healthyStock={data.metrics.healthyStock}
          lowStock={data.metrics.lowStock}
          outOfStock={data.metrics.outOfStock}
          inventoryTotal={data.metrics.inventoryItems}
          quotesTotal={data.metrics.quotesTotal}
          quoteTrend={quoteTrend}
          orderStatusData={orderStatusData}
        />
      </div>

      <div data-dashboard-band="">
        <RecentActivity
          activity={activityQuery.data ?? []}
          notifications={notifications}
          markingRead={markingRead}
          onMarkAllRead={markAllNotificationsRead}
        />
      </div>
    </div>
  );
}
