import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertTriangle,
  Search,
  Download,
  Plus,
  Minus,
  Pencil,
  Boxes,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import { PageHeader, Button } from "@/components/admin/AdminShell";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  exportCsv,
  formatCurrency,
  formatDate,
  logActivity,
  toneClass,
  type Tone,
} from "@/lib/admin-ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin/inventory")({
  component: InventoryAdmin,
});

type Row = {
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

function availability(r: Row): { label: string; tone: Tone } {
  if (r.stock_quantity <= 0) return { label: "Out of Stock", tone: "danger" };
  if (r.stock_quantity <= r.low_stock_threshold) return { label: "Low Stock", tone: "warning" };
  return { label: "In Stock", tone: "success" };
}

function InventoryAdmin() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [avFilter, setAvFilter] = useState("all");
  const [editing, setEditing] = useState<Row | null>(null);
  const [adjust, setAdjust] = useState<null | { row: Row; mode: "add" | "reduce" }>(null);
  const [adjustQty, setAdjustQty] = useState("");

  const { data: categories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("id,name").order("sort_order");
      return data ?? [];
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin-inventory"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id,name,sku,category_id,stock_quantity,low_stock_threshold,min_stock,max_stock,warehouse,supplier,cost_price,selling_price,updated_at")
        .order("name");
      if (error) throw error;
      return data as Row[];
    },
  });

  const filtered = useMemo(() => {
    let rows = data ?? [];
    if (avFilter !== "all") rows = rows.filter((r) => availability(r).label === avFilter);
    const s = search.trim().toLowerCase();
    if (s) rows = rows.filter((r) => [r.name, r.sku, r.warehouse, r.supplier].filter(Boolean).some((v) => v!.toLowerCase().includes(s)));
    return rows;
  }, [data, avFilter, search]);

  const lowCount = (data ?? []).filter((r) => r.stock_quantity <= r.low_stock_threshold).length;
  const catName = (id: string | null) => categories?.find((c) => c.id === id)?.name ?? "—";

  async function saveEdit() {
    if (!editing) return;
    const { error } = await supabase
      .from("products")
      .update({
        sku: editing.sku,
        warehouse: editing.warehouse,
        supplier: editing.supplier,
        cost_price: editing.cost_price,
        selling_price: editing.selling_price,
        stock_quantity: editing.stock_quantity,
        min_stock: editing.min_stock,
        max_stock: editing.max_stock,
        low_stock_threshold: editing.low_stock_threshold,
      })
      .eq("id", editing.id);
    if (error) return toast.error(error.message);
    toast.success(`${editing.name} updated`);
    logActivity({ action: "inventory_updated", entityType: "product", entityId: editing.id, description: `Inventory updated for ${editing.name}` });
    setEditing(null);
    qc.invalidateQueries({ queryKey: ["admin-inventory"] });
  }

  async function applyAdjust() {
    if (!adjust) return;
    const qty = Number(adjustQty);
    if (!qty || qty <= 0) return toast.error("Enter a valid quantity");
    const next = adjust.mode === "add" ? adjust.row.stock_quantity + qty : Math.max(0, adjust.row.stock_quantity - qty);
    const { error } = await supabase.from("products").update({ stock_quantity: next }).eq("id", adjust.row.id);
    if (error) return toast.error(error.message);
    toast.success(`${adjust.mode === "add" ? "Restocked" : "Reduced"} ${adjust.row.name}`);
    logActivity({ action: "inventory_updated", entityType: "product", entityId: adjust.row.id, description: `${adjust.mode === "add" ? "Restocked +" : "Reduced -"}${qty} for ${adjust.row.name}` });
    setAdjust(null);
    setAdjustQty("");
    qc.invalidateQueries({ queryKey: ["admin-inventory"] });
  }

  function exportRows() {
    if (!filtered.length) return toast.error("Nothing to export");
    exportCsv("inventory", filtered.map((r) => ({
      SKU: r.sku ?? "",
      Product: r.name,
      Category: catName(r.category_id),
      Quantity: r.stock_quantity,
      Warehouse: r.warehouse ?? "",
      Supplier: r.supplier ?? "",
      "Cost Price": r.cost_price ?? "",
      "Selling Price": r.selling_price ?? "",
      "Min Stock": r.min_stock,
      "Max Stock": r.max_stock ?? "",
      Availability: availability(r).label,
      "Last Updated": formatDate(r.updated_at),
    })));
    toast.success("Exported CSV");
  }

  return (
    <div>
      <PageHeader
        title="Inventory Management"
        description="Track stock levels, warehouses, suppliers and pricing."
        action={<Button variant="outline" onClick={exportRows}><Download className="mr-1.5 size-4" /> Export</Button>}
      />

      {lowCount > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-warning-border bg-warning-surface p-3 text-sm font-medium text-warning-foreground">
          <AlertTriangle className="size-4 shrink-0" aria-hidden />
          <span>{lowCount} item(s) at or below their low-stock threshold.</span>
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input placeholder="Search inventory…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={avFilter} onValueChange={setAvFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Availability" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All availability</SelectItem>
            <SelectItem value="In Stock">In Stock</SelectItem>
            <SelectItem value="Low Stock">Low Stock</SelectItem>
            <SelectItem value="Out of Stock">Out of Stock</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>SKU</TableHead>
              <TableHead>Product</TableHead>
              <TableHead className="hidden lg:table-cell">Warehouse</TableHead>
              <TableHead>Qty</TableHead>
              <TableHead className="hidden md:table-cell">Selling</TableHead>
              <TableHead>Availability</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}><TableCell colSpan={7}><Skeleton className="h-6 w-full" /></TableCell></TableRow>
            ))}
            {!isLoading && filtered.length === 0 && (
              <TableRow className="hover:bg-transparent"><TableCell colSpan={7} className="p-10 text-center text-muted-foreground"><Boxes className="mx-auto mb-2 size-8 opacity-40" aria-hidden />No inventory found.</TableCell></TableRow>
            )}
            {filtered.map((r) => {
              const av = availability(r);
              return (
                <TableRow key={r.id} className={cn(av.tone === "danger" && "bg-danger-surface/30", av.tone === "warning" && "bg-warning-surface/30")}>
                  <TableCell className="font-mono text-xs">
                    {r.sku ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span>{r.sku}</span>
                        <CopyButton value={r.sku} label={`Copy SKU ${r.sku}`} surface="light" />
                      </span>
                    ) : "—"}
                  </TableCell>
                  <TableCell><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{catName(r.category_id)}</div></TableCell>
                  <TableCell className="hidden lg:table-cell text-muted-foreground">{r.warehouse || "—"}</TableCell>
                  <TableCell className="font-semibold">{r.stock_quantity}</TableCell>
                  <TableCell className="hidden md:table-cell">{formatCurrency(r.selling_price)}</TableCell>
                  <TableCell><Badge className={cn("font-semibold", toneClass[av.tone])}>{av.label}</Badge></TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => { setAdjust({ row: r, mode: "add" }); setAdjustQty(""); }} aria-label="Restock"><Plus className="size-4 text-emerald-600" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => { setAdjust({ row: r, mode: "reduce" }); setAdjustQty(""); }} aria-label="Reduce"><Minus className="size-4 text-amber-600" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => setEditing({ ...r })} aria-label="Edit"><Pencil className="size-4" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          {editing && (
            <>
              <DialogHeader><DialogTitle>{editing.name}</DialogTitle></DialogHeader>
              <div className="grid gap-3 sm:grid-cols-2">
                <NumOrText label="SKU" value={editing.sku ?? ""} onChange={(v) => setEditing({ ...editing, sku: v })} />
                <NumOrText label="Warehouse" value={editing.warehouse ?? ""} onChange={(v) => setEditing({ ...editing, warehouse: v })} />
                <NumOrText label="Supplier" value={editing.supplier ?? ""} onChange={(v) => setEditing({ ...editing, supplier: v })} />
                <NumField label="Quantity" value={editing.stock_quantity} onChange={(v) => setEditing({ ...editing, stock_quantity: v })} />
                <NumField label="Cost Price" value={editing.cost_price ?? 0} onChange={(v) => setEditing({ ...editing, cost_price: v })} />
                <NumField label="Selling Price" value={editing.selling_price ?? 0} onChange={(v) => setEditing({ ...editing, selling_price: v })} />
                <NumField label="Min Stock" value={editing.min_stock} onChange={(v) => setEditing({ ...editing, min_stock: v })} />
                <NumField label="Max Stock" value={editing.max_stock ?? 0} onChange={(v) => setEditing({ ...editing, max_stock: v })} />
                <NumField label="Low-stock threshold" value={editing.low_stock_threshold} onChange={(v) => setEditing({ ...editing, low_stock_threshold: v })} />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                <Button onClick={saveEdit}>Save</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Adjust dialog */}
      <Dialog open={!!adjust} onOpenChange={(o) => !o && setAdjust(null)}>
        <DialogContent className="sm:max-w-sm">
          {adjust && (
            <>
              <DialogHeader><DialogTitle>{adjust.mode === "add" ? "Restock" : "Reduce"} — {adjust.row.name}</DialogTitle></DialogHeader>
              <p className="text-sm text-muted-foreground">Current stock: <strong>{adjust.row.stock_quantity}</strong></p>
              <div>
                <Label className="text-xs">Quantity to {adjust.mode === "add" ? "add" : "remove"}</Label>
                <Input type="number" min={1} value={adjustQty} onChange={(e) => setAdjustQty(e.target.value)} />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAdjust(null)}>Cancel</Button>
                <Button onClick={applyAdjust}>Apply</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NumOrText({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
function NumField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
