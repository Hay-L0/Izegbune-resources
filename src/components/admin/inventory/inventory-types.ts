import type { Tone } from "@/lib/admin-ui";

export type InventoryRow = {
  id: string;
  name: string;
  sku: string | null;
  category_id: string | null;
  stock_quantity: number;
  low_stock_threshold: number;
  min_stock: number;
  max_stock: number | null;
  warehouse: string | null;
  supplier: string | null;
  cost_price: number | null;
  selling_price: number | null;
  updated_at: string;
};

export type StockAvailabilityKey = "in_stock" | "low_stock" | "out_of_stock";

export type StockAvailability = {
  key: StockAvailabilityKey;
  label: "In Stock" | "Low Stock" | "Out of Stock";
  tone: Tone;
};

export function getStockAvailability(
  row: Pick<InventoryRow, "stock_quantity" | "low_stock_threshold">,
): StockAvailability {
  if (row.stock_quantity <= 0) {
    return { key: "out_of_stock", label: "Out of Stock", tone: "danger" };
  }
  if (row.stock_quantity <= row.low_stock_threshold) {
    return { key: "low_stock", label: "Low Stock", tone: "warning" };
  }
  return { key: "in_stock", label: "In Stock", tone: "success" };
}

export type AdjustmentMode = "add" | "reduce";

export function isNonNegFinite(v: number | null): v is number {
  return v !== null && Number.isFinite(v) && v >= 0;
}
