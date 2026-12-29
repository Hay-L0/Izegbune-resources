import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  MessageCircle,
  MessageSquareText,
} from "lucide-react";
import {
  PRODUCT_STATUS_LABELS,
  PRODUCT_STATUS_TONE,
  type ProductRecord,
} from "@/components/admin/products/product-types";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { ProductImage } from "@/components/site/ProductImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toneClass } from "@/lib/admin-ui";
import { cn } from "@/lib/utils";

type ProductPreviewDialogProps = {
  product: ProductRecord;
  categoryName?: string | null;
  onClose: () => void;
  onEdit?: () => void;
};

export function ProductPreviewDialog({
  product,
  categoryName,
  onClose,
  onEdit,
}: ProductPreviewDialogProps) {
  const [view, setView] = useState<"detail" | "card">("detail");

  const images = [product.image_url, ...(product.gallery ?? [])].filter(
    (src, i, all): src is string => Boolean(src) && all.indexOf(src) === i,
  );

  // Public-facing specifications only (no cost_price, selling_price, supplier, warehouse)
  const specs = [
    { label: "Product code", value: product.product_code },
    { label: "SKU", value: product.sku },
    { label: "Brand", value: product.brand },
    { label: "Material", value: product.material },
    { label: "Grade", value: product.grade },
    { label: "Dimensions", value: product.dimensions },
    { label: "Thickness", value: product.thickness },
    { label: "Weight", value: product.weight },
    { label: "Colour", value: product.color },
  ].filter((s): s is { label: string; value: string } => Boolean(s.value && s.value.trim()));

  const intro = product.short_description?.trim();
  const longDescription = product.description?.trim();
  const cardSummary = intro || longDescription;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[92vh] max-w-5xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-border bg-surface px-6 py-4">
          <div className="flex flex-col gap-2 pr-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <DialogTitle className="flex items-center gap-2 font-display text-lg font-extrabold text-primary">
                <Eye className="size-4 text-brand-steel" aria-hidden />
                <span>Storefront Product Preview</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Public catalogue appearance preview. Internal inventory pricing and supplier records
                are never exposed here.
              </DialogDescription>
            </div>
            <Badge className={cn("w-fit font-semibold", toneClass[PRODUCT_STATUS_TONE[product.status]])}>
              {PRODUCT_STATUS_LABELS[product.status]}
              {product.status !== "active" && " · Hidden from public"}
            </Badge>
          </div>
        </DialogHeader>

        <Tabs
          value={view}
          onValueChange={(v) => setView(v as "detail" | "card")}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-sunken/70 px-6 py-2.5">
            <TabsList className="h-9">
              <TabsTrigger value="detail" className="text-xs font-semibold">
                Product Detail Page
              </TabsTrigger>
              <TabsTrigger value="card" className="text-xs font-semibold">
                Catalogue Card
              </TabsTrigger>
            </TabsList>

            {product.status === "active" && product.slug && (
              <Link
                to="/products/$slug"
                params={{ slug: product.slug }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-steel hover:text-brand hover:underline"
              >
                <span>Open live page</span>
                <ExternalLink className="size-3.5" aria-hidden />
              </Link>
            )}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto bg-background p-6">
            <TabsContent value="detail" className="mt-0">
              <div className="rounded-md border border-border bg-surface p-6 sm:p-8">
                <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
                  <ProductGallery
                    images={images}
                    name={product.name || "Untitled Product"}
                    fallbackSlug={product.slug}
                  />

                  <div>
                    {categoryName && (
                      <p className="text-sm font-semibold text-steel">{categoryName}</p>
                    )}
                    <h2 className="mt-1.5 font-display text-2xl font-extrabold leading-tight text-ink sm:text-3xl">
                      {product.name || "Untitled Product"}
                    </h2>
                    {intro && (
                      <p className="mt-3 text-base leading-relaxed text-ink/75">{intro}</p>
                    )}

                    {/* Non-destructive preview of storefront buyer actions */}
                    <div className="mt-6 flex flex-wrap gap-2.5 opacity-85">
                      <span className="inline-flex h-10 items-center gap-2 rounded-sm bg-brand-cta px-5 text-xs font-semibold text-white">
                        <MessageSquareText className="size-4" aria-hidden />
                        <span>Quick Quote</span>
                      </span>
                      <span className="inline-flex h-10 items-center gap-2 rounded-sm border border-border-strong bg-surface px-4 text-xs font-semibold text-ink">
                        <FileSpreadsheet className="size-4 text-brand-steel" aria-hidden />
                        <span>Full Quotation Form</span>
                      </span>
                      <span className="inline-flex h-10 items-center gap-2 rounded-sm border border-border-strong bg-surface px-4 text-xs font-semibold text-ink">
                        <MessageCircle className="size-4 text-whatsapp" aria-hidden />
                        <span>WhatsApp</span>
                      </span>
                    </div>

                    {specs.length > 0 ? (
                      <div className="mt-8">
                        <h3 className="font-display text-lg font-bold text-ink">Specifications</h3>
                        <dl className="mt-3 border-t border-border">
                          {specs.map((s) => {
                            const copyable = s.label === "SKU" || s.label === "Product code";
                            return (
                              <div
                                key={s.label}
                                className="grid grid-cols-[8.5rem_1fr] items-center gap-3 border-b border-border py-2.5 text-sm"
                              >
                                <dt className="font-medium text-muted-foreground">{s.label}</dt>
                                <dd className="flex min-w-0 items-center justify-between gap-2 font-semibold text-ink">
                                  <span className={copyable ? "font-mono tabular-nums" : undefined}>
                                    {s.value}
                                  </span>
                                  {copyable && (
                                    <CopyButton
                                      value={s.value}
                                      label={`Copy ${s.label.toLowerCase()}`}
                                      surface="light"
                                    />
                                  )}
                                </dd>
                              </div>
                            );
                          })}
                        </dl>
                      </div>
                    ) : (
                      <p className="mt-6 text-xs text-muted-foreground">
                        No technical specifications entered yet.
                      </p>
                    )}
                  </div>
                </div>

                {(longDescription || (product.applications?.length ?? 0) > 0) && (
                  <div className="mt-10 grid gap-8 border-t border-border pt-8 lg:grid-cols-2">
                    {longDescription && (
                      <div>
                        <h3 className="font-display text-lg font-bold text-ink">Description</h3>
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink/75">
                          {longDescription}
                        </p>
                      </div>
                    )}
                    {(product.applications?.length ?? 0) > 0 && (
                      <div>
                        <h3 className="font-display text-lg font-bold text-ink">
                          Typical applications
                        </h3>
                        <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
                          {product.applications.map((a) => (
                            <li
                              key={a}
                              className="flex items-start gap-2 border-b border-border py-2 text-sm text-ink/85"
                            >
                              <Check className="mt-0.5 size-4 shrink-0 text-brand-steel" aria-hidden />
                              <span>{a}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="card" className="mt-0">
              <div className="mx-auto max-w-sm">
                <article className="flex flex-col overflow-hidden rounded-md border border-border bg-surface shadow-xs">
                  <div className="relative aspect-[4/3] overflow-hidden border-b border-border/70 bg-surface-sunken">
                    <ProductImage
                      src={product.image_url}
                      fallbackSlug={product.slug}
                      alt={product.name || "Product"}
                    />
                    {product.is_featured && (
                      <span className="absolute left-3 top-3 rounded-xs bg-ink/90 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-white">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    {categoryName && (
                      <p className="text-xs font-medium text-brand-steel">{categoryName}</p>
                    )}
                    <h3 className="mt-1 font-display text-lg font-bold leading-snug text-ink">
                      {product.name || "Untitled Product"}
                    </h3>
                    {cardSummary && (
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {cardSummary}
                      </p>
                    )}
                    <div className="mt-5 flex items-center gap-2 opacity-85">
                      <span className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-brand-cta px-3.5 text-sm font-medium text-white">
                        Request quote
                      </span>
                      <span className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-surface px-3.5 text-sm font-medium text-ink">
                        Details
                      </span>
                    </div>
                  </div>
                </article>
              </div>
            </TabsContent>
          </div>
        </Tabs>

        <DialogFooter className="border-t border-border bg-surface px-6 py-4">
          {onEdit && (
            <Button variant="outline" onClick={onEdit}>
              Edit Product
            </Button>
          )}
          <Button onClick={onClose}>Close Preview</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
