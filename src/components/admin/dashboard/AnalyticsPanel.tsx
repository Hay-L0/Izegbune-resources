import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Boxes, ClipboardList, FileText, Tags, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { DashboardEmptyState } from "@/components/admin/dashboard/DashboardEmptyState";
import { DashboardSectionHeader } from "@/components/admin/dashboard/DashboardSectionHeader";

export type CategoryChartPoint = { name: string; count: number };
export type TrendChartPoint = { date: string; label: string; count: number };
export type OrderStatusPoint = { status: string; count: number };

const TOOLTIP_STYLE: CSSProperties = {
  backgroundColor: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: "6px",
  fontSize: "12px",
  color: "var(--foreground)",
  boxShadow: "var(--shadow-sm)",
};

export function AnalyticsPanel({
  categoryData,
  healthyStock,
  lowStock,
  outOfStock,
  inventoryTotal,
  quotesTotal,
  quoteTrend,
  orderStatusData,
}: {
  categoryData: CategoryChartPoint[];
  healthyStock: number;
  lowStock: number;
  outOfStock: number;
  inventoryTotal: number;
  quotesTotal: number;
  quoteTrend: TrendChartPoint[];
  orderStatusData: OrderStatusPoint[];
}) {
  const stockData = [
    { name: "In Stock", value: healthyStock, color: "#16a34a" },
    { name: "Low Stock", value: lowStock, color: "#d97706" },
    { name: "Out of Stock", value: outOfStock, color: "#dc2626" },
  ];

  return (
    <section aria-labelledby="section-analytics" className="space-y-4">
      <DashboardSectionHeader
        index="03. Operational Analytics"
        title="Catalogue & Pipeline Telemetry"
        description="Distribution across steel product categories, stock readiness, quotation cadence, and order stages."
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* 7-col Catalogue by Category */}
        <div className="rounded-lg border border-border bg-surface p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Tags className="size-4 text-brand-steel" aria-hidden />
              <h3 className="font-display text-sm font-bold text-primary">
                Catalogue Distribution by Category
              </h3>
            </div>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {categoryData.length} group{categoryData.length === 1 ? "" : "s"}
            </span>
          </div>

          {categoryData.length === 0 ? (
            <DashboardEmptyState
              icon={Tags}
              title="No categories populated"
              description="Assign steel and building products to categories to view distribution."
              action={
                <Button variant="outline" size="sm" asChild>
                  <Link to="/admin/categories">Manage Categories</Link>
                </Button>
              }
            />
          ) : (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={categoryData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, bottom: 4, left: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={148}
                    tick={{ fontSize: 11, fill: "var(--foreground)" }}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "var(--surface-sunken)" }} />
                  <Bar
                    dataKey="count"
                    name="Products"
                    fill="#0b3d91"
                    radius={[0, 3, 3, 0]}
                    barSize={20}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 5-col Inventory Stock Health */}
        <div className="rounded-lg border border-border bg-surface p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Boxes className="size-4 text-brand-steel" aria-hidden />
              <h3 className="font-display text-sm font-bold text-primary">
                Inventory Stock Health
              </h3>
            </div>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {inventoryTotal} tracked SKUs
            </span>
          </div>

          {inventoryTotal === 0 ? (
            <DashboardEmptyState
              icon={Boxes}
              title="No inventory tracked yet"
              description="Add products with stock quantities to inspect warehouse readiness."
              action={
                <Button variant="outline" size="sm" asChild>
                  <Link to="/admin/inventory">Open Inventory</Link>
                </Button>
              }
            />
          ) : (
            <>
              <div className="h-[206px] w-full">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart
                    data={stockData}
                    margin={{ top: 6, right: 10, bottom: 0, left: -12 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: "var(--foreground)" }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      cursor={{ fill: "var(--surface-sunken)" }}
                    />
                    <Bar dataKey="value" name="SKUs" radius={[3, 3, 0, 0]} barSize={36}>
                      {stockData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs">
                {stockData.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <span
                      aria-hidden
                      className="size-2.5 rounded-xs"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-muted-foreground">{item.name}:</span>
                    <span className="font-mono font-semibold tabular-nums text-primary">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* 6-col Quote Requests */}
        <div className="rounded-lg border border-border bg-surface p-5 xl:col-span-6">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="size-4 text-brand-steel" aria-hidden />
              <h3 className="font-display text-sm font-bold text-primary">
                Quote Requests (30-Day Window)
              </h3>
            </div>
            <Link
              to="/admin/quotes"
              className="text-xs font-semibold text-brand-steel hover:text-brand hover:underline"
            >
              Open Quotes
            </Link>
          </div>

          {quotesTotal === 0 ? (
            <DashboardEmptyState
              icon={FileText}
              title="No quote requests recorded"
              description="Inbound customer RFQ submissions and logged quotes will plot across the 30-day timeline."
              action={
                <Button variant="outline" size="sm" asChild>
                  <Link to="/admin/quotes">Go to Quotes</Link>
                </Button>
              }
            />
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart
                  data={quoteTrend}
                  margin={{ top: 8, right: 12, bottom: 0, left: -12 }}
                >
                  <defs>
                    <linearGradient id="izemsQuoteGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0b3d91" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#0b3d91" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                    interval={4}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    name="Quotes"
                    stroke="#0b3d91"
                    fill="url(#izemsQuoteGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 6-col Orders by Fulfillment Status */}
        <div className="rounded-lg border border-border bg-surface p-5 xl:col-span-6">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="size-4 text-brand-steel" aria-hidden />
              <h3 className="font-display text-sm font-bold text-primary">
                Orders by Fulfillment Stage
              </h3>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-semibold text-brand-steel hover:text-brand hover:underline"
            >
              Open Orders
            </Link>
          </div>

          {orderStatusData.length === 0 ? (
            <DashboardEmptyState
              icon={ClipboardList}
              title="No fulfillment orders logged"
              description="Order processing, dispatch, and delivery breakdowns will display once orders are recorded."
              action={
                <Button variant="outline" size="sm" asChild>
                  <Link to="/admin/orders">Go to Orders</Link>
                </Button>
              }
            />
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={orderStatusData}
                  margin={{ top: 8, right: 12, bottom: 0, left: -12 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="status"
                    tick={{ fontSize: 10, fill: "var(--foreground)" }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    cursor={{ fill: "var(--surface-sunken)" }}
                  />
                  <Bar
                    dataKey="count"
                    name="Orders"
                    fill="#1e73be"
                    radius={[3, 3, 0, 0]}
                    barSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
