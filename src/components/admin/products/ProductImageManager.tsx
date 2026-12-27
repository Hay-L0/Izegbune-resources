import { useId, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { uploadMedia } from "@/lib/media";
import { ProductImage } from "@/components/site/ProductImage";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const ACCEPTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

type ProductImageManagerProps = {
  mainImage: string | null;
  gallery: string[];
  onMainImageChange: (url: string | null) => void;
  onGalleryChange: (urls: string[]) => void;
  disabled?: boolean;
};

function validateImageFile(file: File): string | null {
  if (!ACCEPTED_MIME_TYPES.has(file.type)) {
    return "Please choose a JPG, PNG, WebP, or AVIF image.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `"${file.name}" exceeds the 5 MB image limit.`;
  }
  return null;
}

export function ProductImageManager({
  mainImage,
  gallery,
  onMainImageChange,
  onGalleryChange,
  disabled = false,
}: ProductImageManagerProps) {
  const mainInputId = useId();
  const galleryInputId = useId();
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGalleryCount, setUploadingGalleryCount] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleMainUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const invalid = validateImageFile(file);
    if (invalid) {
      setUploadError(invalid);
      toast.error(invalid);
      return;
    }

    setUploadError(null);
    setUploadingMain(true);
    try {
      const url = await uploadMedia(file, "products");
      onMainImageChange(url);
      toast.success("Primary image uploaded");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploadingMain(false);
    }
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;

    const validFiles: File[] = [];
    for (const file of files) {
      const invalid = validateImageFile(file);
      if (invalid) {
        setUploadError(invalid);
        toast.error(invalid);
      } else {
        validFiles.push(file);
      }
    }
    if (!validFiles.length) return;

    setUploadError(null);
    setUploadingGalleryCount(validFiles.length);
    const uploaded: string[] = [];
    try {
      for (const file of validFiles) {
        const url = await uploadMedia(file, "products");
        uploaded.push(url);
      }
      if (uploaded.length) {
        onGalleryChange([...gallery, ...uploaded]);
        toast.success(
          uploaded.length === 1
            ? "Gallery image added"
            : `${uploaded.length} gallery images added`,
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gallery upload failed";
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploadingGalleryCount(0);
    }
  }

  function removeGalleryAt(index: number) {
    onGalleryChange(gallery.filter((_, i) => i !== index));
  }

  function moveGallery(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= gallery.length) return;
    const next = [...gallery];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onGalleryChange(next);
  }

  function promoteToPrimary(index: number) {
    const chosen = gallery[index];
    if (!chosen) return;
    const remaining = gallery.filter((_, i) => i !== index);
    if (mainImage && mainImage !== chosen && !remaining.includes(mainImage)) {
      remaining.unshift(mainImage);
    }
    onMainImageChange(chosen);
    onGalleryChange(remaining);
    toast.success("Set as primary product image");
  }

  return (
    <div className="space-y-6">
      {uploadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-danger-border bg-danger-surface px-3.5 py-2.5 text-xs text-danger-foreground"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Primary Image Section */}
      <div className="rounded-lg border border-border bg-surface-sunken/50 p-4 sm:p-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-md border border-border bg-white sm:w-52">
            {mainImage ? (
              <ProductImage src={mainImage} alt="Primary product image preview" />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-1.5 text-muted-foreground">
                <ImagePlus className="size-6 opacity-50" aria-hidden />
                <span className="text-xs font-medium">No primary image</span>
              </div>
            )}
            {uploadingMain && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/60 text-white">
                <Loader2 className="size-5 animate-spin" aria-hidden />
                <span className="text-xs font-medium">Uploading…</span>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <h4 className="font-display text-sm font-bold text-primary">
                Primary Catalogue Image
              </h4>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Displayed on catalogue cards, search results, and as the first gallery frame on the
                product detail page. Recommended 4:3 or square ratio, JPG/PNG/WebP up to 5 MB.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Label
                htmlFor={mainInputId}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border-strong bg-surface px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-secondary"
              >
                <Upload className="size-3.5 text-brand-steel" aria-hidden />
                <span>
                  {uploadingMain
                    ? "Uploading…"
                    : mainImage
                      ? "Replace Image"
                      : "Upload Primary Image"}
                </span>
              </Label>
              <input
                id={mainInputId}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                disabled={disabled || uploadingMain}
                onChange={handleMainUpload}
              />

              {mainImage && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disabled || uploadingMain}
                  onClick={() => onMainImageChange(null)}
                  className="h-9 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                  <span>Remove</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Additional Gallery Images */}
      <div className="rounded-lg border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 border-b border-border pb-3 sm:flex-row sm:items-center">
          <div>
            <h4 className="font-display text-sm font-bold text-primary">
              Additional Gallery Images ({gallery.length})
            </h4>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Extra angles, technical close-ups, or warehouse stock photos shown in the detail
              gallery.
            </p>
          </div>

          <div className="shrink-0">
            <Label
              htmlFor={galleryInputId}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-border-strong bg-surface-sunken px-3.5 text-xs font-semibold text-primary transition-colors hover:bg-secondary"
            >
              {uploadingGalleryCount > 0 ? (
                <Loader2 className="size-3.5 animate-spin text-brand-steel" aria-hidden />
              ) : (
                <ImagePlus className="size-3.5 text-brand-steel" aria-hidden />
              )}
              <span>
                {uploadingGalleryCount > 0
                  ? `Uploading ${uploadingGalleryCount}…`
                  : "Add Gallery Photos"}
              </span>
            </Label>
            <input
              id={galleryInputId}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              disabled={disabled || uploadingGalleryCount > 0}
              onChange={handleGalleryUpload}
            />
          </div>
        </div>

        {gallery.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">
            No additional gallery images yet. Upload one or more photos to build a multi-image
            gallery.
          </p>
        ) : (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {gallery.map((src, idx) => (
              <li
                key={`${src}-${idx}`}
                className="group overflow-hidden rounded-md border border-border bg-surface-sunken"
              >
                <div className="aspect-square overflow-hidden bg-white">
                  <ProductImage src={src} alt={`Gallery frame ${idx + 1}`} />
                </div>
                <div className="flex items-center justify-between gap-1 border-t border-border px-1.5 py-1.5">
                  <div className="flex items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      disabled={disabled || idx === 0}
                      onClick={() => moveGallery(idx, -1)}
                      aria-label="Move image left"
                      title="Move left"
                    >
                      <ArrowLeft className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      disabled={disabled || idx === gallery.length - 1}
                      onClick={() => moveGallery(idx, 1)}
                      aria-label="Move image right"
                      title="Move right"
                    >
                      <ArrowRight className="size-3.5" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 text-brand-steel"
                      disabled={disabled}
                      onClick={() => promoteToPrimary(idx)}
                      aria-label="Set as primary image"
                      title="Promote to primary image"
                    >
                      <Star className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7 text-destructive hover:text-destructive"
                      disabled={disabled}
                      onClick={() => removeGalleryAt(idx)}
                      aria-label="Remove gallery image"
                      title="Remove"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
