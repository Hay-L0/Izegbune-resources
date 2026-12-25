import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  Package,
  ClipboardList,
  MessageSquare,
  Mail,
  AlertTriangle,
  Tags,
  CheckCircle2,
  XCircle,
  Clock,
  Boxes,
  Users,
  Bell,
  Activity,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { supabase } from "@/lib/supabase/client";
import { PageHeader } from "@/components/admin/AdminShell";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime, humanize } from "@/lib/admin-ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Overview,
});

const CHART_COLORS = ["#0b3d91", "#2563eb", "#38bdf8", "#f59e0b", "#10b981", "#64748b", "#ef4444"];

function Overview() {
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["admin-overview-v2"],
    queryFn: async () => {
      const [
        products,
        categories,
        orders,
        quotes,
        messages,
        subs,
        stock,
        customers,
      ] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("categories").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id,status,created_at"),
        supabase.from("quotes").select("id,status,created_at"),
        supabase
          .from("messages")
          .select("id", { count: "exact", head: true })
          .eq("status", "new"),
        supabase
          .from("newsletter_subscribers")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),
        supabase.from("products").select("stock_quantity,low_stock_threshold,category_id"),
        supabase
          .from("user_roles")
          .select("user_id", { count: "exact", head: true })
          .eq("role", "customer"),
      ]);

      const orderRows = orders.data ?? [];
      const quoteRows = quotes.data ?? [];
      const stockRows = stock.data ?? [];
      const low = stockRows.filter(
        (p) => p.stock_quantity <= p.low_stock_threshold,
      );

      return {
        products: products.count ?? 0,
        categories: categories.count ?? 0,
        orders: orderRows.length,
        pendingOrders: orderRows.filter((o) => o.status === "pending" || o.status === "processing").length,
        completedOrders: orderRows.filter((o) => o.status === "delivered" || o.status === "paid").length,
        pendingQuotes: quoteRows.filter((q) => q.status === "pending" || q.status === "reviewing").length,
        approvedQuotes: quoteRows.filter((q) => q.status === "approved" || q.status === "completed").length,
        rejectedQuotes: quoteRows.filter((q) => q.status === "rejected" || q.status === "cancelled").length,
        newMessages: messages.count ?? 0,
        subscribers: subs.count ?? 0,
        inventoryItems: stockRows.length,
        lowStock: low.length,
        customers: customers.count ?? 0,
        orderRows,
        quoteRows,
        stockRows,
      };
    },
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["admin-overview-categories"],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("id,name");
      return data ?? [];
    },
  });

  const { data: activity } = useQuery({
    queryKey: ["admin-activity"],
    queryFn: async () => {
      const { data } = await supabase
        .from("activity_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8);
      return data ?? [];
    },
  });

  const { data: notifications } = useQuery({
    queryKey: ["admin-notifications"],
    queryFn: async () => {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8);
      return data ?? [];
    },
  });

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
      const d = days.find((x) => x.date === key);
      if (d) d.count++;
    });
    return days;
  }, [data]);

  const orderStatusData = useMemo(() => {
    const map: Record<string, number> = {};
    (data?.orderRows ?? []).forEach((o) => {
      map[o.status] = (map[o.status] ?? 0) + 1;
    });
    return Object.entries(map).map(([status, count]) => ({
      status: humanize(status),
      count,
    }));
  }, [data]);

  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    (data?.stockRows ?? []).forEach((p) => {
      const key = p.category_id ?? "uncategorised";
      map[key] = (map[key] ?? 0) + 1;
    });
    return Object.entries(map).map(([id, value]) => ({
      name:
        categoriesData?.find((c) => c.id === id)?.name ?? "Uncategorised",
      value,
    }));
  }, [data, categoriesData]);

  const cards = [
    { label: "Products", value: data?.products, icon: Package, to: "/admin/products", tone: "text-info-foreground bg-info-surface" },
    { label: "Categories", value: data?.categories, icon: Tags, to: "/admin/categories", tone: "text-info-foreground bg-info-surface" },
    { label: "Pending Quotes", value: data?.pendingQuotes, icon: Clock, to: "/admin/quotes", tone: "text-warning-foreground bg-warning-surface" },
    { label: "Approved Quotes", value: data?.approvedQuotes, icon: CheckCircle2, to: "/admin/quotes", tone: "text-success-foreground bg-success-surface" },
    { label: "Rejected Quotes", value: data?.rejectedQuotes, icon: XCircle, to: "/admin/quotes", tone: "text-danger-foreground bg-danger-surface" },
    { label: "Total Orders", value: data?.orders, icon: ClipboardList, to: "/admin/orders", tone: "text-info-foreground bg-info-surface" },
    { label: "Pending Orders", value: data?.pendingOrders, icon: Clock, to: "/admin/orders", tone: "text-warning-foreground bg-warning-surface" },
    { label: "Completed Orders", value: data?.completedOrders, icon: CheckCircle2, to: "/admin/orders", tone: "text-success-foreground bg-success-surface" },
    { label: "Inventory Items", value: data?.inventoryItems, icon: Boxes, to: "/admin/inventory", tone: "text-info-foreground bg-info-surface" },
    { label: "Low Stock", value: data?.lowStock, icon: AlertTriangle, to: "/admin/inventory", tone: "text-danger-foreground bg-danger-surface" },
    { label: "New Messages", value: data?.newMessages, icon: MessageSquare, to: "/admin/messages", tone: "text-info-foreground bg-info-surface" },
    { label: "Subscribers", value: data?.subscribers, icon: Mail, to: "/admin/newsletter", tone: "text-success-foreground bg-success-surface" },
    { label: "Customers", value: data?.customers, icon: Users, to: "/admin/users", tone: "text-foreground bg-muted" },
  ] as const;

  return (
    <div>
      <PageHeader
        title="Dashboard Overview"
        description="Operational snapshot across quotes, orders, catalogue inventory and incoming activity."
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="group rounded-xl border border-border bg-card p-4 transition-colors hover:border-brand-steel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className={cn("mb-3 flex size-9 items-center justify-center rounded-lg", c.tone)}>
              <c.icon className="size-4" aria-hidden />
            </div>
            {isLoading ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <p className="font-display text-2xl font-extrabold tabular-nums text-primary">
                <AnimatedNumber value={c.value ?? 0} />
              </p>
            )}
            <p className="mt-0.5 text-xs font-medium text-muted-foreground">{c.label}</p>
          </Link>
        ))}
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Quote Requests (Last 30 Days)" icon={TrendingUp}>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={quoteTrend}>
              <defs>
                <linearGradient id="qg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0b3d91" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#0b3d91" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={4} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={24} />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#0b3d91" fill="url(#qg)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Orders by Status" icon={ClipboardList}>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={orderStatusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="status" tick={{ fontSize: 10 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={24} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Products by Category" icon={Tags}>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {categoryData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Inventory Stock Levels" icon={Boxes}>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={[
                { name: "Healthy", value: Math.max(0, (data?.inventoryItems ?? 0) - (data?.lowStock ?? 0)) },
                { name: "Low Stock", value: data?.lowStock ?? 0 },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={24} />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                <Cell fill="#10b981" />
                <Cell fill="#ef4444" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Activity + Notifications */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
            <Activity className="size-4 text-brand-steel" aria-hidden />
            <h2 className="font-display text-sm font-bold text-primary">Recent Activity</h2>
          </div>
          <ul className="divide-y divide-border">
            {(activity ?? []).length === 0 && (
              <li className="py-4 text-sm text-muted-foreground">No activity recorded yet.</li>
            )}
            {(activity ?? []).map((a) => (
              <li key={a.id} className="flex items-start gap-3 py-2.5 text-sm">
                <Activity className="mt-1 size-3.5 shrink-0 text-brand-steel" aria-hidden />
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{a.description || humanize(a.action)}</p>
                  <p className="text-xs text-muted-foreground">
                    {a.actor_name ? `${a.actor_name} · ` : ""}
                    {formatDateTime(a.created_at)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-brand-steel" aria-hidden />
              <h2 className="font-display text-sm font-bold text-primary">Notifications</h2>
            </div>
            {(notifications ?? []).some((n) => !n.is_read) && (
              <button
                type="button"
                className="cursor-pointer text-xs font-semibold text-brand-steel hover:text-brand hover:underline"
                onClick={async () => {
                  await supabase
                    .from("notifications")
                    .update({ is_read: true })
                    .eq("is_read", false);
                  qc.invalidateQueries({ queryKey: ["admin-notifications"] });
                }}
              >
                Mark all read
              </button>
            )}
          </div>
          <ul className="space-y-2">
            {(notifications ?? []).length === 0 && (
              <li className="py-4 text-sm text-muted-foreground">No notifications.</li>
            )}
            {(notifications ?? []).map((n) => (
              <li
                key={n.id}
                className={cn(
                  "rounded-lg border p-3 text-sm transition-colors",
                  n.is_read
                    ? "border-border bg-card"
                    : "border-info-border bg-info-surface/40",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-foreground">{n.title}</p>
                    {n.body && <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>}
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDateTime(n.created_at)}
                    </p>
                  </div>
                  {!n.is_read && <Badge variant="info">Unread</Badge>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Package;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
        <Icon className="size-4 text-brand-steel" aria-hidden />
        <h2 className="font-display text-sm font-bold text-primary">{title}</h2>
      </div>
      {children}
    </div>
  );
}
