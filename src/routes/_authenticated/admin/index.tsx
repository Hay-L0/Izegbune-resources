import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import gsap from "gsap";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { ADMIN_ACCESS_QUERY_KEY, fetchMyAdminAccess } from "@/lib/admin-access";
import { humanize } from "@/lib/admin-ui";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/states";
import { DashboardWelcome } from "@/components/admin/dashboard/DashboardWelcome";
import {
  DashboardMetrics,
  type OverviewMetricsData,
} from "@/components/admin/dashboard/DashboardMetrics";
import { OperationalAttention } from "@/components/admin/dashboard/OperationalAttention";
import {
  RecentActivity,
  type ActivityEntry,
  type NotificationEntry,
} from "@/components/admin/dashboard/RecentActivity";
import { DashboardSkeleton } from "@/components/admin/dashboard/DashboardSkeleton";

const AnalyticsPanel = lazy(() =>
  import("@/components/admin/dashboard/AnalyticsPanel").then((m) => ({
    default: m.AnalyticsPanel,
  })),
);

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Overview,
});

function Overview() {
  const qc = useQueryClient();
  const rootRef = useRef<HTMLDivElement>(null);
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
            .select("id,name,sku,status,stock_quantity,low_stock_threshold,category_id"),
          supabase.from("categories").select("id,name").order("sort_order"),
          supabase.from("orders").select("id,fulfillment_status,payment_status,created_at"),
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
          (o) => o.fulfillment_status === "delivered" || o.payment_status === "paid",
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
        name: data?.categoryRows.find((c) => c.id === id)?.name ?? "Uncategorised",
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [data]);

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

  useEffect(() => {
    if (isLoading || !data || !rootRef.current) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-dashboard-reveal]", {
          y: 16,
          opacity: 0,
          duration: 0.45,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });
      }, rootRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, [isLoading, data]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (overviewQuery.isError || !data) {
    return (
      <div className="space-y-6">
        <DashboardWelcome operator={operatorQuery.data} />
        <ErrorState
          title="Could not load dashboard metrics"
          description="Verify your connection or permissions and try again."
          action={
            <Button variant="outline" onClick={() => overviewQuery.refetch()}>
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div ref={rootRef} className="space-y-8">
      <div data-dashboard-reveal>
        <DashboardWelcome operator={operatorQuery.data} />
      </div>

      <div data-dashboard-reveal>
        <DashboardMetrics data={data.metrics} />
      </div>

      <div data-dashboard-reveal>
        <OperationalAttention
          pendingQuotes={data.metrics.pendingQuotes}
          pendingOrders={data.metrics.pendingOrders}
          newMessages={data.metrics.newMessages}
          lowStock={data.metrics.lowStock}
          outOfStock={data.metrics.outOfStock}
        />
      </div>

      <div data-dashboard-reveal>
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12" aria-label="Loading charts">
              <div className="rounded-lg border border-border bg-surface p-5 xl:col-span-7">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="mt-5 h-[250px] w-full" />
              </div>
              <div className="rounded-lg border border-border bg-surface p-5 xl:col-span-5">
                <Skeleton className="h-5 w-36" />
                <Skeleton className="mt-5 h-[250px] w-full" />
              </div>
            </div>
          }
        >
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
        </Suspense>
      </div>

      <div data-dashboard-reveal>
        <RecentActivity
          activity={activityQuery.data ?? []}
          notifications={notificationsQuery.data ?? []}
          markingRead={markingRead}
          onMarkAllRead={markAllNotificationsRead}
        />
      </div>
    </div>
  );
}
