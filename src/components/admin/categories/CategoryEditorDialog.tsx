import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, FolderTree, Hash, Package } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase/client";
import { logActivity } from "@/lib/admin-ui";
import {
  slugifyCategory,
  type CategoryLinkedSummary,
  type CategoryRecord,
} from "@/components/admin/categories/category-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

type CategoryEditorDialogProps = {
  category: CategoryRecord;
  linkedSummary?: CategoryLinkedSummary;
  onClose: () => void;
  onSaved: () => void;
};

export function CategoryEditorDialog({
  category,
  linkedSummary,
  onClose,
  onSaved,
}: CategoryEditorDialogProps) {
  const isNew = !category.id;
  const [form, setForm] = useState<CategoryRecord>(() => ({
    ...category,
    description: category.description ?? "",
  }));
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(() => Boolean(category.id));
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const isDirty = useMemo(() => {
    return (
      form.name !== category.name ||
      form.slug !== category.slug ||
      (form.description ?? "") !== (category.description ?? "") ||
      form.sort_order !== category.sort_order
    );
  }, [category, form]);

  function requestClose() {
    if (saving) return;
    if (isDirty) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  }

  function handleNameChange(value: string) {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: slugManuallyEdited ? prev.slug : slugifyCategory(value),
    }));
  }

  function handleSlugChange(value: string) {
    setSlugManuallyEdited(true);
    setForm((prev) => ({ ...prev, slug: value }));
  }

  async function save() {
    const errors: Record<string, string> = {};
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      errors.name = "Category name is required.";
    }

    const candidateSlug = slugifyCategory(form.slug.trim() || trimmedName);
    if (!candidateSlug) {
      errors.slug = "Enter a valid slug with letters or numbers.";
    }

    if (!Number.isFinite(form.sort_order) || form.sort_order < 0) {
      errors.sort_order = "Display order must be zero or a positive integer.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      toast.error(Object.values(errors)[0]);
      return;
    }

    setFieldErrors({});
    setSaving(true);

    const payload = {
      name: trimmedName,
      slug: candidateSlug,
      description: form.description?.trim() || null,
      sort_order: Math.trunc(form.sort_order),
    };

    const res = isNew
      ? await supabase.from("categories").insert(payload).select("id").single()
      : await supabase.from("categories").update(payload).eq("id", form.id);

    setSaving(false);

    if (res.error) {
      if (res.error.code === "23505") {
        setFieldErrors({ slug: "A category with this name or slug already exists." });
        toast.error("A category with this name or slug already exists.");
      } else {
        toast.error(res.error.message);
      }
      return;
    }

    const savedId = isNew ? res.data?.id : form.id;
    logActivity({
      action: isNew ? "category_created" : "category_updated",
      entityType: "category",
      entityId: savedId,
      description: `${isNew ? "Created" : "Updated"} category: ${trimmedName}`,
    });

    toast.success(isNew ? "Category created" : "Category updated");
    onSaved();
  }

  const effectiveSlug = slugifyCategory(form.slug.trim() || form.name) || "category-slug";

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) requestClose();
        }}
      >
        <DialogContent className="flex max-h-[90vh] max-w-xl flex-col gap-0 overflow-hidden p-0">
          <DialogHeader className="border-b border-border bg-surface px-6 py-4">
            <div className="flex items-start justify-between gap-3 pr-8">
              <div>
                <DialogTitle className="flex items-center gap-2 font-display text-lg font-extrabold text-primary">
                  <FolderTree className="size-4 text-brand-steel" aria-hidden />
                  <span>{isNew ? "Create Product Category" : `Edit · ${category.name}`}</span>
                </DialogTitle>
                <DialogDescription className="mt-0.5 text-xs text-muted-foreground">
                  Categories organise the public storefront navigation and internal product filtering.
                  {isDirty && " Unsaved changes pending."}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
              <div className="grid gap-1.5">
                <Label htmlFor="cat-name">
                  Category Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="cat-name"
                  placeholder="e.g. Structural Steel Beams"
                  value={form.name}
                  aria-invalid={Boolean(fieldErrors.name)}
                  onChange={(e) => handleNameChange(e.target.value)}
                />
                {fieldErrors.name && (
                  <p className="text-xs text-destructive">{fieldErrors.name}</p>
                )}
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="cat-order" className="flex items-center gap-1">
                  <Hash className="size-3.5 text-muted-foreground" aria-hidden />
                  <span>Sort Order</span>
                </Label>
                <Input
                  id="cat-order"
                  type="number"
                  min={0}
                  step={1}
                  className="font-mono tabular-nums"
                  value={Number.isFinite(form.sort_order) ? form.sort_order : 0}
                  aria-invalid={Boolean(fieldErrors.sort_order)}
                  onChange={(e) => {
                    const n = e.target.value === "" ? 0 : Number(e.target.value);
                    setForm((prev) => ({
                      ...prev,
                      sort_order: Number.isFinite(n) && n >= 0 ? Math.trunc(n) : 0,
                    }));
                  }}
                />
                {fieldErrors.sort_order && (
                  <p className="text-xs text-destructive">{fieldErrors.sort_order}</p>
                )}
              </div>
            </div>

            <div className="grid gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="cat-slug">URL Slug</Label>
                {slugManuallyEdited && form.name.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setSlugManuallyEdited(false);
                      setForm((prev) => ({ ...prev, slug: slugifyCategory(prev.name) }));
                    }}
                    className="cursor-pointer text-[11px] font-medium text-brand-steel hover:underline"
                  >
                    Sync from name
                  </button>
                )}
              </div>
              <Input
                id="cat-slug"
                placeholder="structural-steel-beams"
                value={form.slug}
                aria-invalid={Boolean(fieldErrors.slug)}
                onChange={(e) => handleSlugChange(e.target.value)}
                className="font-mono text-xs"
              />
              {fieldErrors.slug ? (
                <p className="text-xs text-destructive">{fieldErrors.slug}</p>
              ) : (
                <p className="text-[11px] text-muted-foreground">
                  Catalogue filter URL: /products?category={effectiveSlug}
                </p>
              )}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="cat-desc">Category Description</Label>
              <Textarea
                id="cat-desc"
                rows={3}
                placeholder="Brief engineering or procurement summary for this material family."
                value={form.description ?? ""}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>

            {!isNew && linkedSummary && (
              <div className="rounded-lg border border-border bg-surface-sunken/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Package className="size-4 text-brand-steel" aria-hidden />
                    <span className="font-display text-xs font-bold uppercase tracking-wider text-primary">
                      Assigned Catalogue Items
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                    {linkedSummary.total} total · {linkedSummary.active} active
                  </span>
                </div>

                {linkedSummary.samples.length > 0 ? (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    {linkedSummary.samples.map((item) => (
                      <span
                        key={item.id}
                        className="rounded border border-border bg-surface px-2 py-0.5 text-xs text-foreground"
                      >
                        {item.name}
                      </span>
                    ))}
                    {linkedSummary.total > linkedSummary.samples.length && (
                      <span className="text-xs text-muted-foreground">
                        +{linkedSummary.total - linkedSummary.samples.length} more
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-muted-foreground">
                    No products are currently assigned to this category.
                  </p>
                )}

                <div className="mt-3">
                  <Link
                    to="/admin/products"
                    search={{ category: category.id }}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-steel hover:text-brand hover:underline"
                  >
                    <span>Inspect products in this category</span>
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </Link>
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="border-t border-border bg-surface px-6 py-4">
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
              {saving ? "Saving…" : isNew ? "Create Category" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved category changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved edits for “{form.name || "New Category"}”. Closing now will discard
              them.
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
