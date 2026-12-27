import { useMemo, useState } from "react";
import { Eye, FileText, Image as ImageIcon, Layers, Plus, Settings2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { logActivity } from "@/lib/admin-ui";
import {
  PRODUCT_STATUS_LABELS,
  slugifyProduct,
  type CategoryOption,
  type ProductRecord,
  type ProductStatus,
} from "@/components/admin/products/product-types";
import { ProductImageManager } from "@/components/admin/products/ProductImageManager";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type ProductEditorDialogProps = {
  product: ProductRecord;
  categories: CategoryOption[];
  onClose: () => void;
  onSaved: () => void;
  onPreviewDraft?: (draft: ProductRecord) => void;
};

export function ProductEditorDialog({
  product,
  categories,
  onClose,
  onSaved,
  onPreviewDraft,
}: ProductEditorDialogProps) {
  const [form, setForm] = useState<ProductRecord>(() => ({
    ...product,
    applications: [...(product.applications ?? [])],
    tags: [...(product.tags ?? [])],
    gallery: [...(product.gallery ?? [])],
  }));
  const [tab, setTab] = useState("basic");
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [newApp, setNewApp] = useState("");
  const [newTag, setNewTag] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isNew = !product.id;

  const isDirty = useMemo(() => {
    return JSON.stringify(form) !== JSON.stringify({
      ...product,
      applications: product.applications ?? [],
      tags: product.tags ?? [],
      gallery: product.gallery ?? [],
    });
  }, [form, product]);

  function requestClose() {
    if (saving) return;
    if (isDirty) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  }

  function addApplication() {
    const val = newApp.trim();
    if (!val) return;
    if (form.applications.includes(val)) {
      setNewApp("");
      return;
    }
    setForm((f) => ({ ...f, applications: [...f.applications, val] }));
    setNewApp("");
  }

  function removeApplication(val: string) {
    setForm((f) => ({
      ...f,
      applications: f.applications.filter((item) => item !== val),
    }));
  }

  function addTag() {
    const val = newTag.trim().toLowerCase();
    if (!val) return;
    if (form.tags.includes(val)) {
      setNewTag("");
      return;
    }
    setForm((f) => ({ ...f, tags: [...f.tags, val] }));
    setNewTag("");
  }

  function removeTag(val: string) {
    setForm((f) => ({
      ...f,
      tags: f.tags.filter((item) => item !== val),
    }));
  }

  async function save() {
    const errors: Record<string, string> = {};
    const trimmedName = form.name.trim();
    if (!trimmedName) errors.name = "Product name is required.";

    const slug = (form.slug.trim() || slugifyProduct(trimmedName)).trim();
    if (!slug) {
      errors.slug = "Enter a name or slug containing letters or numbers.";
    }

    if (form.price !== null && (!Number.isFinite(form.price) || form.price < 0)) {
      errors.price = "Price must be zero or a positive number.";
    }
    if (!Number.isFinite(form.stock_quantity) || form.stock_quantity < 0) {
      errors.stock_quantity = "Stock quantity cannot be negative.";
    }
    if (!Number.isFinite(form.low_stock_threshold) || form.low_stock_threshold < 0) {
      errors.low_stock_threshold = "Low-stock threshold cannot be negative.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (errors.name || errors.slug) setTab("basic");
      else setTab("visibility");
      toast.error(Object.values(errors)[0]);
      return;
    }

    setFieldErrors({});
    setSaving(true);

    const payload = {
      name: trimmedName,
      slug,
      short_description: form.short_description?.trim() || null,
      description: form.description?.trim() || null,
      category_id: form.category_id,
      sku: form.sku?.trim() || null,
      product_code: form.product_code?.trim() || null,
      brand: form.brand?.trim() || null,
      material: form.material?.trim() || null,
      grade: form.grade?.trim() || null,
      dimensions: form.dimensions?.trim() || null,
      thickness: form.thickness?.trim() || null,
      weight: form.weight?.trim() || null,
      color: form.color?.trim() || null,
      applications: form.applications,
      tags: form.tags,
      price: form.price,
      stock_quantity: Math.trunc(form.stock_quantity),
      low_stock_threshold: Math.trunc(form.low_stock_threshold),
      status: form.status,
      image_url: form.image_url,
      gallery: form.gallery,
      is_featured: form.is_featured,
      seo_title: form.seo_title?.trim() || null,
      meta_description: form.meta_description?.trim() || null,
      og_image_url: form.og_image_url?.trim() || null,
    };

    const res = isNew
      ? await supabase.from("products").insert(payload).select("id").single()
      : await supabase.from("products").update(payload).eq("id", form.id);

    setSaving(false);

    if (res.error) {
      toast.error(res.error.message);
      return;
    }

    const savedId = isNew ? res.data?.id : form.id;
    logActivity({
      action: isNew ? "product_created" : "product_updated",
      entityType: "product",
      entityId: savedId,
      description: `${isNew ? "Created" : "Updated"} product: ${trimmedName}`,
    });

    toast.success(isNew ? "Product created" : "Product changes saved");
    onSaved();
  }

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) requestClose();
        }}
      >
        <DialogContent className="flex max-h-[92vh] max-w-4xl flex-col gap-0 overflow-hidden p-0">
          <DialogHeader className="border-b border-border bg-surface px-6 py-4">
            <div className="flex flex-col gap-1 pr-8 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <DialogTitle className="font-display text-lg font-extrabold text-primary">
                  {isNew ? "Add Catalogue Product" : `Edit · ${product.name}`}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Fields marked with <span className="text-destructive">*</span> are required.
                  {isDirty && " Unsaved changes pending."}
                </DialogDescription>
              </div>
              {form.status && (
                <span className="font-mono text-xs font-medium text-brand-steel">
                  Status: {PRODUCT_STATUS_LABELS[form.status]}
                </span>
              )}
            </div>
          </DialogHeader>

          <Tabs
            value={tab}
            onValueChange={setTab}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="border-b border-border bg-surface-sunken/70 px-6 py-2">
              <TabsList className="grid h-auto w-full grid-cols-2 gap-1 bg-transparent p-0 sm:grid-cols-4">
                <TabsTrigger
                  value="basic"
                  className="h-9 justify-start gap-2 rounded-md border border-transparent px-3 text-xs font-semibold data-[state=active]:border-border data-[state=active]:bg-surface data-[state=active]:text-primary data-[state=active]:shadow-none"
                >
                  <FileText className="size-3.5 text-brand-steel" aria-hidden />
                  <span>01. Basic Info</span>
                </TabsTrigger>
                <TabsTrigger
                  value="media"
                  className="h-9 justify-start gap-2 rounded-md border border-transparent px-3 text-xs font-semibold data-[state=active]:border-border data-[state=active]:bg-surface data-[state=active]:text-primary data-[state=active]:shadow-none"
                >
                  <ImageIcon className="size-3.5 text-brand-steel" aria-hidden />
                  <span>02. Media ({(form.image_url ? 1 : 0) + form.gallery.length})</span>
                </TabsTrigger>
                <TabsTrigger
                  value="specs"
                  className="h-9 justify-start gap-2 rounded-md border border-transparent px-3 text-xs font-semibold data-[state=active]:border-border data-[state=active]:bg-surface data-[state=active]:text-primary data-[state=active]:shadow-none"
                >
                  <Layers className="size-3.5 text-brand-steel" aria-hidden />
                  <span>03. Specifications</span>
                </TabsTrigger>
                <TabsTrigger
                  value="visibility"
                  className="h-9 justify-start gap-2 rounded-md border border-transparent px-3 text-xs font-semibold data-[state=active]:border-border data-[state=active]:bg-surface data-[state=active]:text-primary data-[state=active]:shadow-none"
                >
                  <Settings2 className="size-3.5 text-brand-steel" aria-hidden />
                  <span>04. Visibility &amp; SEO</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              {/* SECTION A: BASIC INFORMATION */}
              <TabsContent value="basic" className="mt-0 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-1.5 sm:col-span-2">
                    <Label htmlFor="prod-name">
                      Product Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="prod-name"
                      placeholder="e.g. Universal H-Beam Steel 200x200"
                      value={form.name}
                      aria-invalid={Boolean(fieldErrors.name)}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, name: e.target.value }))
                      }
                    />
                    {fieldErrors.name && (
                      <p className="text-xs text-destructive">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor="prod-slug">URL Slug</Label>
                    <Input
                      id="prod-slug"
                      placeholder={slugifyProduct(form.name) || "auto-generated-from-name"}
                      value={form.slug}
                      aria-invalid={Boolean(fieldErrors.slug)}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, slug: e.target.value }))
                      }
                      className="font-mono text-xs"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Public URL: /products/{form.slug.trim() || slugifyProduct(form.name) || "slug"}
                    </p>
                  </div>

                  <div className="grid gap-1.5">
                    <Label>Category</Label>
                    <Select
                      value={form.category_id ?? "none"}
                      onValueChange={(v) =>
                        setForm((f) => ({
                          ...f,
                          category_id: v === "none" ? null : v,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Uncategorised</SelectItem>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor="prod-code">Product Code</Label>
                    <Input
                      id="prod-code"
                      placeholder="e.g. IZM-STL-200"
                      value={form.product_code ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, product_code: e.target.value }))
                      }
                      className="font-mono text-xs"
                    />
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor="prod-sku">SKU</Label>
                    <Input
                      id="prod-sku"
                      placeholder="e.g. HB-200-12M"
                      value={form.sku ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, sku: e.target.value }))
                      }
                      className="font-mono text-xs"
                    />
                  </div>
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="prod-short">Short Summary</Label>
                  <Textarea
                    id="prod-short"
                    rows={2}
                    placeholder="Concise 1–2 sentence overview displayed on product catalogue cards and page header."
                    value={form.short_description ?? ""}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, short_description: e.target.value }))
                    }
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="prod-desc">Full Description</Label>
                  <Textarea
                    id="prod-desc"
                    rows={5}
                    placeholder="Detailed engineering overview, structural suitability, sourcing standards, and delivery notes."
                    value={form.description ?? ""}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                  />
                </div>
              </TabsContent>

              {/* SECTION B: MEDIA & GALLERY */}
              <TabsContent value="media" className="mt-0">
                <ProductImageManager
                  mainImage={form.image_url}
                  gallery={form.gallery}
                  onMainImageChange={(url) =>
                    setForm((f) => ({ ...f, image_url: url }))
                  }
                  onGalleryChange={(urls) =>
                    setForm((f) => ({ ...f, gallery: urls }))
                  }
                  disabled={saving}
                />
              </TabsContent>

              {/* SECTION C: SPECIFICATIONS & APPLICATIONS */}
              <TabsContent value="specs" className="mt-0 space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="grid gap-1.5">
                    <Label htmlFor="spec-brand">Brand / Mill</Label>
                    <Input
                      id="spec-brand"
                      placeholder="e.g. IZEMS Certified"
                      value={form.brand ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, brand: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="spec-material">Material</Label>
                    <Input
                      id="spec-material"
                      placeholder="e.g. Structural Carbon Steel"
                      value={form.material ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, material: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="spec-grade">Grade</Label>
                    <Input
                      id="spec-grade"
                      placeholder="e.g. ASTM A36 / S275JR"
                      value={form.grade ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, grade: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="spec-dimensions">Dimensions</Label>
                    <Input
                      id="spec-dimensions"
                      placeholder="e.g. 200mm × 200mm × 12m"
                      value={form.dimensions ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, dimensions: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="spec-thickness">Thickness / Wall</Label>
                    <Input
                      id="spec-thickness"
                      placeholder="e.g. 8mm flange / 12mm web"
                      value={form.thickness ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, thickness: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="spec-weight">Unit Weight</Label>
                    <Input
                      id="spec-weight"
                      placeholder="e.g. 49.9 kg/m"
                      value={form.weight ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, weight: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid gap-1.5 sm:col-span-2 lg:col-span-1">
                    <Label htmlFor="spec-color">Finish / Colour</Label>
                    <Input
                      id="spec-color"
                      placeholder="e.g. Mill finish / Hot-dip galvanized"
                      value={form.color ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, color: e.target.value }))
                      }
                    />
                  </div>
                </div>

                {/* Typical Applications List */}
                <div className="rounded-lg border border-border bg-surface-sunken/50 p-4">
                  <Label htmlFor="new-application" className="font-display text-sm font-bold text-primary">
                    Typical Applications
                  </Label>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    List structural or industrial use cases shown on the public product page.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Input
                      id="new-application"
                      placeholder="e.g. Multi-storey steel framing"
                      value={newApp}
                      onChange={(e) => setNewApp(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addApplication();
                        }
                      }}
                    />
                    <Button type="button" variant="outline" onClick={addApplication}>
                      <Plus className="size-4" aria-hidden />
                      <span>Add</span>
                    </Button>
                  </div>

                  {form.applications.length > 0 && (
                    <ul className="mt-3 divide-y divide-border rounded-md border border-border bg-surface">
                      {form.applications.map((app) => (
                        <li
                          key={app}
                          className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
                        >
                          <span>{app}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-7 text-destructive hover:text-destructive"
                            onClick={() => removeApplication(app)}
                            aria-label={`Remove ${app}`}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Tags */}
                <div className="rounded-lg border border-border bg-surface p-4">
                  <Label htmlFor="new-tag" className="font-display text-sm font-bold text-primary">
                    Search Tags
                  </Label>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Keywords helping customers and staff discover this material.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Input
                      id="new-tag"
                      placeholder="e.g. structural-steel"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addTag();
                        }
                      }}
                    />
                    <Button type="button" variant="outline" onClick={addTag}>
                      <Plus className="size-4" aria-hidden />
                      <span>Add</span>
                    </Button>
                  </div>
                  {form.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {form.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface-sunken px-2.5 py-1 text-xs font-medium text-foreground"
                        >
                          <span>{tag}</span>
                          <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            aria-label={`Remove tag ${tag}`}
                            className="cursor-pointer text-muted-foreground hover:text-destructive"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* SECTION D: VISIBILITY, STOCK & SEO */}
              <TabsContent value="visibility" className="mt-0 space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-1.5">
                    <Label>Publication Status</Label>
                    <Select
                      value={form.status}
                      onValueChange={(v) =>
                        setForm((f) => ({ ...f, status: v as ProductStatus }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active (Visible on storefront)</SelectItem>
                        <SelectItem value="draft">Draft (Hidden from public)</SelectItem>
                        <SelectItem value="out_of_stock">Out of stock</SelectItem>
                        <SelectItem value="archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-end">
                    <label
                      htmlFor="prod-featured"
                      className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-md border border-border bg-surface-sunken/60 px-3.5 text-sm font-medium text-primary"
                    >
                      <Checkbox
                        id="prod-featured"
                        checked={form.is_featured}
                        onCheckedChange={(checked) =>
                          setForm((f) => ({ ...f, is_featured: Boolean(checked) }))
                        }
                      />
                      <span>Feature on homepage &amp; catalogue</span>
                    </label>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="grid gap-1.5">
                    <Label htmlFor="prod-stock">Stock Quantity</Label>
                    <Input
                      id="prod-stock"
                      type="number"
                      min={0}
                      value={Number.isFinite(form.stock_quantity) ? form.stock_quantity : 0}
                      onChange={(e) => {
                        const n = e.target.value === "" ? 0 : Number(e.target.value);
                        setForm((f) => ({
                          ...f,
                          stock_quantity: Number.isFinite(n) && n >= 0 ? n : 0,
                        }));
                      }}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="prod-low">Low-Stock Alert Threshold</Label>
                    <Input
                      id="prod-low"
                      type="number"
                      min={0}
                      value={
                        Number.isFinite(form.low_stock_threshold)
                          ? form.low_stock_threshold
                          : 0
                      }
                      onChange={(e) => {
                        const n = e.target.value === "" ? 0 : Number(e.target.value);
                        setForm((f) => ({
                          ...f,
                          low_stock_threshold: Number.isFinite(n) && n >= 0 ? n : 0,
                        }));
                      }}
                    />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="prod-price">Reference Price (₦ optional)</Label>
                    <Input
                      id="prod-price"
                      type="number"
                      min={0}
                      placeholder="Quote-based if empty"
                      value={form.price ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) return setForm((f) => ({ ...f, price: null }));
                        const n = Number(val);
                        setForm((f) => ({
                          ...f,
                          price: Number.isFinite(n) && n >= 0 ? n : 0,
                        }));
                      }}
                    />
                  </div>
                </div>

                {/* Search Engine Metadata */}
                <div className="space-y-4 rounded-lg border border-border bg-surface-sunken/50 p-4">
                  <div>
                    <h4 className="font-display text-sm font-bold text-primary">
                      Search &amp; Social Metadata
                    </h4>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Optional overrides for search engine titles and OpenGraph social snippets.
                    </p>
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor="seo-title">SEO Title</Label>
                    <Input
                      id="seo-title"
                      placeholder={`${form.name || "Product Name"} | IZEMS Global Resources Ltd`}
                      value={form.seo_title ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, seo_title: e.target.value }))
                      }
                    />
                  </div>

                  <div className="grid gap-1.5">
                    <Label htmlFor="seo-desc">Meta Description</Label>
                    <Textarea
                      id="seo-desc"
                      rows={2}
                      placeholder="Defaults to short summary or description when omitted."
                      value={form.meta_description ?? ""}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, meta_description: e.target.value }))
                      }
                    />
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>

          <DialogFooter className="flex flex-col-reverse gap-2 border-t border-border bg-surface px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {onPreviewDraft && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onPreviewDraft(form)}
                  disabled={saving}
                  className="w-full sm:w-auto"
                >
                  <Eye className="size-4 text-brand-steel" aria-hidden />
                  <span>Preview Storefront View</span>
                </Button>
              )}
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={requestClose}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={save}
                disabled={saving}
                className="bg-brand-cta hover:bg-brand-cta-hover"
              >
                {saving ? "Saving…" : isNew ? "Create Product" : "Save Changes"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved product changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You have modified details on “{form.name || "New Product"}”. Leaving now will discard
              your unsaved edits.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmDiscard(false);
                onClose();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Discard changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
