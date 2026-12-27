import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { logActivity } from "@/lib/admin-ui";
import {
  isNonNegFinite,
  type InventoryRow,
} from "@/components/admin/inventory/inventory-types";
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

type InventoryEditDialogProps = {
  row: InventoryRow;
  onClose: () => void;
  onSaved: () => void;
};

export function InventoryEditDialog({
  row,
  onClose,
  onSaved,
}: InventoryEditDialogProps) {
  const [form, setForm] = useState<InventoryRow>(() => ({ ...row }));
  const [saving, setSaving] = useState(false);

  async function saveEdit() {
    if (
      !isNonNegFinite(form.stock_quantity) ||
      !isNonNegFinite(form.min_stock) ||
      !isNonNegFinite(form.low_stock_threshold)
    ) {
      return toast.error("Stock quantities and thresholds must be non-negative numbers.");
    }
    if (form.cost_price !== null && !isNonNegFinite(form.cost_price)) {
      return toast.error("Cost price must be a non-negative number.");
    }
    if (form.selling_price !== null && !isNonNegFinite(form.selling_price)) {
      return toast.error("Selling price must be a non-negative number.");
    }
    if (form.max_stock !== null && !isNonNegFinite(form.max_stock)) {
      return toast.error("Max stock must be a non-negative number.");
    }

    setSaving(true);
    const { error } = await supabase
      .from("products")
      .update({
        sku: form.sku?.trim() || null,
        warehouse: form.warehouse?.trim() || null,
        supplier: form.supplier?.trim() || null,
        cost_price: form.cost_price,
        selling_price: form.selling_price,
        stock_quantity: Math.trunc(form.stock_quantity),
        min_stock: Math.trunc(form.min_stock),
        max_stock: form.max_stock !== null ? Math.trunc(form.max_stock) : null,
        low_stock_threshold: Math.trunc(form.low_stock_threshold),
      })
      .eq("id", form.id);
    setSaving(false);

    if (error) return toast.error(error.message);

    toast.success(`${form.name} updated`);
    logActivity({
      action: "inventory_updated",
      entityType: "product",
      entityId: form.id,
      description: `Inventory updated for ${form.name}`,
    });
    onSaved();
  }

  return (
    <Dialog open onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent className="flex max-h-[90vh] max-w-xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-border bg-surface px-6 py-4">
          <DialogTitle className="font-display text-lg font-extrabold text-primary">
            {row.name}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Update SKU, warehouse location, supplier, stock limits, and internal pricing.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Stock &amp; Thresholds
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="inv-edit-sku" className="text-xs">
                  SKU
                </Label>
                <Input
                  id="inv-edit-sku"
                  value={form.sku ?? ""}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="font-mono text-xs"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inv-edit-qty" className="text-xs">
                  Quantity
                </Label>
                <Input
                  id="inv-edit-qty"
                  type="number"
                  min={0}
                  className="font-mono tabular-nums"
                  value={Number.isFinite(form.stock_quantity) ? form.stock_quantity : 0}
                  onChange={(e) => {
                    const n = e.target.value === "" ? 0 : Number(e.target.value);
                    setForm({
                      ...form,
                      stock_quantity: Number.isFinite(n) && n >= 0 ? n : 0,
                    });
                  }}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inv-edit-min" className="text-xs">
                  Min Stock
                </Label>
                <Input
                  id="inv-edit-min"
                  type="number"
                  min={0}
                  className="font-mono tabular-nums"
                  value={Number.isFinite(form.min_stock) ? form.min_stock : 0}
                  onChange={(e) => {
                    const n = e.target.value === "" ? 0 : Number(e.target.value);
                    setForm({
                      ...form,
                      min_stock: Number.isFinite(n) && n >= 0 ? n : 0,
                    });
                  }}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inv-edit-max" className="text-xs">
                  Max Stock
                </Label>
                <Input
                  id="inv-edit-max"
                  type="number"
                  min={0}
                  placeholder="Optional"
                  className="font-mono tabular-nums"
                  value={form.max_stock ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return setForm({ ...form, max_stock: null });
                    const n = Number(val);
                    setForm({
                      ...form,
                      max_stock: Number.isFinite(n) && n >= 0 ? n : 0,
                    });
                  }}
                />
              </div>
              <div className="grid gap-1.5 sm:col-span-2">
                <Label htmlFor="inv-edit-low" className="text-xs">
                  Low-stock threshold
                </Label>
                <Input
                  id="inv-edit-low"
                  type="number"
                  min={0}
                  className="font-mono tabular-nums"
                  value={
                    Number.isFinite(form.low_stock_threshold) ? form.low_stock_threshold : 0
                  }
                  onChange={(e) => {
                    const n = e.target.value === "" ? 0 : Number(e.target.value);
                    setForm({
                      ...form,
                      low_stock_threshold: Number.isFinite(n) && n >= 0 ? n : 0,
                    });
                  }}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Warehouse, Supplier &amp; Pricing
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="inv-edit-warehouse" className="text-xs">
                  Warehouse
                </Label>
                <Input
                  id="inv-edit-warehouse"
                  value={form.warehouse ?? ""}
                  onChange={(e) => setForm({ ...form, warehouse: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inv-edit-supplier" className="text-xs">
                  Supplier
                </Label>
                <Input
                  id="inv-edit-supplier"
                  value={form.supplier ?? ""}
                  onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inv-edit-cost" className="text-xs">
                  Cost Price (₦)
                </Label>
                <Input
                  id="inv-edit-cost"
                  type="number"
                  min={0}
                  placeholder="Optional"
                  className="font-mono tabular-nums"
                  value={form.cost_price ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return setForm({ ...form, cost_price: null });
                    const n = Number(val);
                    setForm({
                      ...form,
                      cost_price: Number.isFinite(n) && n >= 0 ? n : 0,
                    });
                  }}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="inv-edit-selling" className="text-xs">
                  Selling Price (₦)
                </Label>
                <Input
                  id="inv-edit-selling"
                  type="number"
                  min={0}
                  placeholder="Optional"
                  className="font-mono tabular-nums"
                  value={form.selling_price ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return setForm({ ...form, selling_price: null });
                    const n = Number(val);
                    setForm({
                      ...form,
                      selling_price: Number.isFinite(n) && n >= 0 ? n : 0,
                    });
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="border-t border-border bg-surface px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={saveEdit}
            disabled={saving}
            className="bg-brand-cta hover:bg-brand-cta-hover"
          >
            {saving ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
