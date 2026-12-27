import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { logActivity, toneClass } from "@/lib/admin-ui";
import { cn } from "@/lib/utils";
import {
  getStockAvailability,
  type AdjustmentMode,
  type InventoryRow,
} from "@/components/admin/inventory/inventory-types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type StockAdjustDialogProps = {
  row: InventoryRow;
  initialMode: AdjustmentMode;
  onClose: () => void;
  onApplied: () => void;
};

export function StockAdjustDialog({
  row,
  initialMode,
  onClose,
  onApplied,
}: StockAdjustDialogProps) {
  const [mode, setMode] = useState<AdjustmentMode>(initialMode);
  const [rawValue, setRawValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const calculation = useMemo(() => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      return { valid: false as const, message: null, next: row.stock_quantity, delta: 0, clamped: false };
    }
    const parsed = Number(trimmed);
    const qty = Math.trunc(parsed);
    if (!Number.isFinite(parsed) || qty <= 0 || qty !== parsed) {
      return {
        valid: false as const,
        message: "Enter a valid positive whole-number quantity.",
        next: row.stock_quantity,
        delta: 0,
        clamped: false,
      };
    }

    if (mode === "add") {
      return {
        valid: true as const,
        message: null,
        next: row.stock_quantity + qty,
        delta: qty,
        clamped: false,
      };
    }

    const clamped = qty > row.stock_quantity;
    const next = Math.max(0, row.stock_quantity - qty);
    return {
      valid: true as const,
      message: null,
      next,
      delta: next - row.stock_quantity,
      clamped,
    };
  }, [mode, rawValue, row.stock_quantity]);

  const currentAvail = getStockAvailability(row);
  const nextAvail = getStockAvailability({
    stock_quantity: calculation.next,
    low_stock_threshold: row.low_stock_threshold,
  });

  async function applyAdjustment() {
    if (!calculation.valid) {
      setErrorMsg(calculation.message ?? "Enter a valid positive whole-number quantity.");
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    const { error } = await supabase
      .from("products")
      .update({ stock_quantity: calculation.next })
      .eq("id", row.id);

    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      toast.error(error.message);
      return;
    }

    const absQty = Math.abs(calculation.delta);
    toast.success(`${mode === "add" ? "Restocked" : "Reduced"} ${row.name}`);
    logActivity({
      action: "inventory_updated",
      entityType: "product",
      entityId: row.id,
      description: `${mode === "add" ? "Restocked +" : "Reduced -"}${absQty} for ${row.name}`,
    });
    onApplied();
  }

  return (
    <Dialog open onOpenChange={(o) => !o && !submitting && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-lg font-extrabold text-primary">
            {mode === "add" ? "Restock" : "Reduce Stock"} — {row.name}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {row.sku ? `SKU: ${row.sku}` : "No SKU"}
            {row.warehouse ? ` · ${row.warehouse}` : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div
            role="group"
            aria-label="Adjustment type"
            className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-surface-sunken p-1"
          >
            <button
              type="button"
              onClick={() => {
                setMode("add");
                setErrorMsg(null);
              }}
              className={cn(
                "flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-semibold transition-colors",
                mode === "add"
                  ? "bg-surface text-primary shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Plus className="size-3.5 text-emerald-600" aria-hidden />
              <span>Restock (+)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("reduce");
                setErrorMsg(null);
              }}
              className={cn(
                "flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-semibold transition-colors",
                mode === "reduce"
                  ? "bg-surface text-primary shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Minus className="size-3.5 text-amber-600" aria-hidden />
              <span>Reduce (−)</span>
            </button>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="adjust-qty-input">
              Quantity to {mode === "add" ? "add" : "remove"}
            </Label>
            <Input
              id="adjust-qty-input"
              type="number"
              min={1}
              step={1}
              autoFocus
              placeholder="Enter whole units…"
              value={rawValue}
              onChange={(e) => {
                setRawValue(e.target.value);
                setErrorMsg(null);
              }}
              className="h-10 font-mono text-base font-semibold tabular-nums"
            />
            {(errorMsg || calculation.message) && (
              <p className="text-xs font-medium text-destructive">
                {errorMsg || calculation.message}
              </p>
            )}
          </div>

          <div className="rounded-lg border border-border bg-surface-sunken/55 p-3.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Current stock</span>
              <span>Resulting stock</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-lg font-bold text-foreground tabular-nums">
                  {row.stock_quantity}
                </span>
                <Badge className={cn("font-semibold", toneClass[currentAvail.tone])}>
                  {currentAvail.label}
                </Badge>
              </div>
              <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
              <div className="flex items-center gap-2">
                <Badge className={cn("font-semibold", toneClass[nextAvail.tone])}>
                  {nextAvail.label}
                </Badge>
                <span className="font-mono text-lg font-extrabold text-primary tabular-nums">
                  {calculation.next}
                </span>
              </div>
            </div>

            {calculation.clamped && (
              <p className="mt-2.5 flex items-start gap-1.5 text-xs text-warning-foreground">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>
                  Reduction exceeds current stock ({row.stock_quantity}); stock will be set to 0.
                </span>
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={applyAdjustment}
            disabled={submitting || !calculation.valid}
            className="bg-brand-cta hover:bg-brand-cta-hover"
          >
            {submitting ? "Applying…" : "Apply"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
