import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useBlocker, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  UserCheck,
} from "lucide-react";
import ownerFallback from "@/assets/owner.jpg";
import { supabase } from "@/lib/supabase/client";
import { invalidatePublicSettingsCache } from "@/lib/admin-settings.functions";
import { uploadMedia } from "@/lib/media";
import { formatDateTime, logActivity } from "@/lib/admin-ui";
import {
  PUBLIC_SITE_SETTING_KEYS,
  normalizePhoneKey,
  resolvePublicSiteConfig,
  siteConfig,
  toTelHref,
  toWhatsAppDigits,
} from "@/lib/site-config";
import { PageHeader } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/states";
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

export const Route = createFileRoute("/_authenticated/admin/settings")({
  component: SettingsAdmin,
});

type SettingsRow = {
  key: string;
  value: string | null;
  is_public: boolean;
  updated_at: string;
};

type CompanyFormState = {
  companyName: string;
  companyTagline: string;
  businessEmail: string;
  primaryPhone: string;
  additionalPhones: string[];
  whatsappNumbers: string[];
  businessAddress: string;
  founderName: string;
  founderRole: string;
};

type FieldErrors = {
  companyName?: string;
  companyTagline?: string;
  businessEmail?: string;
  primaryPhone?: string;
  additionalPhones?: string;
  additionalPhoneRows?: Record<number, string>;
  whatsappNumbers?: string;
  whatsappNumberRows?: Record<number, string>;
  businessAddress?: string;
  founderName?: string;
  founderRole?: string;
};

const MAX_OWNER_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

function countDigits(value: string): number {
  return value.replace(/\D/g, "").length;
}

function isValidPhoneFormat(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (!/^[0-9+\s()-]+$/.test(trimmed)) return false;
  const digits = countDigits(trimmed);
  return digits >= 7 && digits <= 15;
}

const companySettingsSchema = z.object({
  companyName: z
    .string()
    .trim()
    .min(2, "Company display name is required (at least 2 characters).")
    .max(120, "Company display name must be 120 characters or fewer."),
  companyTagline: z
    .string()
    .trim()
    .min(2, "Company tagline is required (at least 2 characters).")
    .max(120, "Company tagline must be 120 characters or fewer."),
  businessEmail: z
    .string()
    .trim()
    .email("Enter a valid business email address.")
    .max(160, "Email address must be 160 characters or fewer."),
  primaryPhone: z
    .string()
    .trim()
    .refine(isValidPhoneFormat, "Enter a valid primary phone number (7–15 digits)."),
  businessAddress: z
    .string()
    .trim()
    .min(5, "Business address is required (at least 5 characters).")
    .max(300, "Business address must be 300 characters or fewer."),
  founderName: z
    .string()
    .trim()
    .min(2, "Founder name is required (at least 2 characters).")
    .max(100, "Founder name must be 100 characters or fewer."),
  founderRole: z
    .string()
    .trim()
    .min(2, "Founder role/title is required (at least 2 characters).")
    .max(100, "Founder role/title must be 100 characters or fewer."),
});

function buildFormFromMap(map?: Record<string, string>): CompanyFormState {
  const resolved = resolvePublicSiteConfig(map);
  return {
    companyName: resolved.name,
    companyTagline: resolved.tagline,
    businessEmail: resolved.email,
    primaryPhone: resolved.phone,
    additionalPhones: [...resolved.additionalPhones],
    whatsappNumbers: resolved.whatsappNumbers.map((w) => w.display),
    businessAddress: resolved.address,
    founderName: resolved.founder.name,
    founderRole: resolved.founder.role,
  };
}

function normalizeFormSnapshot(form: CompanyFormState): string {
  return JSON.stringify({
    companyName: form.companyName.trim(),
    companyTagline: form.companyTagline.trim(),
    businessEmail: form.businessEmail.trim(),
    primaryPhone: form.primaryPhone.trim(),
    additionalPhones: form.additionalPhones.map((v) => v.trim()),
    whatsappNumbers: form.whatsappNumbers.map((v) => v.trim()),
    businessAddress: form.businessAddress.trim(),
    founderName: form.founderName.trim(),
    founderRole: form.founderRole.trim(),
  });
}

function validateCompanyForm(form: CompanyFormState): FieldErrors {
  const errors: FieldErrors = {};

  const base = companySettingsSchema.safeParse({
    companyName: form.companyName,
    companyTagline: form.companyTagline,
    businessEmail: form.businessEmail,
    primaryPhone: form.primaryPhone,
    businessAddress: form.businessAddress,
    founderName: form.founderName,
    founderRole: form.founderRole,
  });

  if (!base.success) {
    for (const issue of base.error.issues) {
      const field = issue.path[0];
      if (field === "companyName" && !errors.companyName) errors.companyName = issue.message;
      if (field === "companyTagline" && !errors.companyTagline) {
        errors.companyTagline = issue.message;
      }
      if (field === "businessEmail" && !errors.businessEmail) errors.businessEmail = issue.message;
      if (field === "primaryPhone" && !errors.primaryPhone) errors.primaryPhone = issue.message;
      if (field === "businessAddress" && !errors.businessAddress) {
        errors.businessAddress = issue.message;
      }
      if (field === "founderName" && !errors.founderName) errors.founderName = issue.message;
      if (field === "founderRole" && !errors.founderRole) errors.founderRole = issue.message;
    }
  }

  const primaryKey = normalizePhoneKey(form.primaryPhone);
  const additionalRowErrors: Record<number, string> = {};
  const seenAdditionalKeys = new Set<string>();

  form.additionalPhones.forEach((raw, idx) => {
    const trimmed = raw.replace(/\s+/g, " ").trim();
    if (!trimmed) {
      additionalRowErrors[idx] = "Enter a phone number or remove this blank line.";
      return;
    }
    if (!isValidPhoneFormat(trimmed)) {
      additionalRowErrors[idx] = "Enter a valid phone number (7–15 digits).";
      return;
    }
    const key = normalizePhoneKey(trimmed);
    if (primaryKey && key === primaryKey) {
      additionalRowErrors[idx] = "Matches the primary phone number already listed above.";
      return;
    }
    if (seenAdditionalKeys.has(key)) {
      additionalRowErrors[idx] = "Duplicate additional phone number.";
      return;
    }
    seenAdditionalKeys.add(key);
  });

  if (Object.keys(additionalRowErrors).length > 0) {
    errors.additionalPhoneRows = additionalRowErrors;
    errors.additionalPhones = "Review the highlighted additional phone line(s).";
  }

  const whatsappRowErrors: Record<number, string> = {};
  const seenWhatsAppKeys = new Set<string>();
  const nonEmptyWhatsApp = form.whatsappNumbers.filter((v) => v.trim().length > 0);

  if (form.whatsappNumbers.length === 0 || nonEmptyWhatsApp.length === 0) {
    errors.whatsappNumbers = "Add at least one active WhatsApp number for customer enquiries.";
  }

  form.whatsappNumbers.forEach((raw, idx) => {
    const trimmed = raw.replace(/\s+/g, " ").trim();
    if (!trimmed) {
      whatsappRowErrors[idx] = "Enter a WhatsApp number or remove this blank line.";
      return;
    }
    if (!isValidPhoneFormat(trimmed)) {
      whatsappRowErrors[idx] = "Enter a valid WhatsApp number (7–15 digits).";
      return;
    }
    const key = normalizePhoneKey(trimmed);
    if (seenWhatsAppKeys.has(key)) {
      whatsappRowErrors[idx] = "Duplicate WhatsApp number.";
      return;
    }
    seenWhatsAppKeys.add(key);
  });

  if (Object.keys(whatsappRowErrors).length > 0) {
    errors.whatsappNumberRows = whatsappRowErrors;
    if (!errors.whatsappNumbers) {
      errors.whatsappNumbers = "Review the highlighted WhatsApp number(s).";
    }
  }

  return errors;
}

function hasValidationErrors(errors: FieldErrors): boolean {
  return Boolean(
    errors.companyName ||
      errors.companyTagline ||
      errors.businessEmail ||
      errors.primaryPhone ||
      errors.additionalPhones ||
      errors.whatsappNumbers ||
      errors.businessAddress ||
      errors.founderName ||
      errors.founderRole,
  );
}

function SettingsAdmin() {
  const qc = useQueryClient();
  const router = useRouter();
  const refreshSettingsCache = useServerFn(invalidatePublicSettingsCache);

  const [form, setForm] = useState<CompanyFormState>(() => buildFormFromMap());
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    normalizeFormSnapshot(buildFormFromMap()),
  );
  const [hydrated, setHydrated] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [lastSavedNotice, setLastSavedNotice] = useState<string | null>(null);

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [resetPhotoConfirmOpen, setResetPhotoConfirmOpen] = useState(false);
  const [resettingPhoto, setResettingPhoto] = useState(false);

  const settingsQuery = useQuery({
    queryKey: ["admin-site-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("key, value, is_public, updated_at")
        .in("key", [...PUBLIC_SITE_SETTING_KEYS]);

      if (error) throw error;

      const rows = (data ?? []) as SettingsRow[];
      const map: Record<string, string> = {};
      let latestUpdatedAt: string | null = null;

      for (const row of rows) {
        if (row.value != null) {
          map[row.key] = row.value;
        }
        if (row.updated_at && (!latestUpdatedAt || row.updated_at > latestUpdatedAt)) {
          latestUpdatedAt = row.updated_at;
        }
      }

      return { map, rows, latestUpdatedAt };
    },
  });

  const isDirty = useMemo(
    () => hydrated && normalizeFormSnapshot(form) !== savedSnapshot,
    [form, hydrated, savedSnapshot],
  );

  // Hydrate initial form state once settings load, and resync whenever clean.
  useEffect(() => {
    if (!settingsQuery.data) return;
    if (!hydrated || !isDirty) {
      const initial = buildFormFromMap(settingsQuery.data.map);
      setForm(initial);
      setSavedSnapshot(normalizeFormSnapshot(initial));
      setHydrated(true);
    }
  }, [settingsQuery.data, hydrated, isDirty]);

  const blocker = useBlocker({
    shouldBlockFn: () => isDirty && !saving,
    enableBeforeUnload: () => isDirty && !saving,
    withResolver: true,
  });

  const ownerImageUrl = settingsQuery.data?.map.owner_image_url?.trim() || null;
  const totalPhoneCount = 1 + form.additionalPhones.filter((p) => p.trim()).length;
  const totalWhatsAppCount = form.whatsappNumbers.filter((w) => w.trim()).length;

  function updateField<K extends keyof CompanyFormState>(key: K, value: CompanyFormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaveError(null);
    setLastSavedNotice(null);
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function updateAdditionalPhone(index: number, value: string) {
    setForm((prev) => {
      const next = [...prev.additionalPhones];
      next[index] = value;
      return { ...prev, additionalPhones: next };
    });
    setSaveError(null);
    setLastSavedNotice(null);
    setFieldErrors((prev) => ({
      ...prev,
      additionalPhones: undefined,
      additionalPhoneRows: undefined,
    }));
  }

  function addAdditionalPhone() {
    setForm((prev) => ({
      ...prev,
      additionalPhones: [...prev.additionalPhones, ""],
    }));
    setSaveError(null);
    setLastSavedNotice(null);
  }

  function removeAdditionalPhone(index: number) {
    setForm((prev) => ({
      ...prev,
      additionalPhones: prev.additionalPhones.filter((_, i) => i !== index),
    }));
    setSaveError(null);
    setLastSavedNotice(null);
    setFieldErrors((prev) => ({
      ...prev,
      additionalPhones: undefined,
      additionalPhoneRows: undefined,
    }));
  }

  function updateWhatsAppNumber(index: number, value: string) {
    setForm((prev) => {
      const next = [...prev.whatsappNumbers];
      next[index] = value;
      return { ...prev, whatsappNumbers: next };
    });
    setSaveError(null);
    setLastSavedNotice(null);
    setFieldErrors((prev) => ({
      ...prev,
      whatsappNumbers: undefined,
      whatsappNumberRows: undefined,
    }));
  }

  function addWhatsAppNumber() {
    setForm((prev) => ({
      ...prev,
      whatsappNumbers: [...prev.whatsappNumbers, ""],
    }));
    setSaveError(null);
    setLastSavedNotice(null);
  }

  function removeWhatsAppNumber(index: number) {
    if (form.whatsappNumbers.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      whatsappNumbers: prev.whatsappNumbers.filter((_, i) => i !== index),
    }));
    setSaveError(null);
    setLastSavedNotice(null);
    setFieldErrors((prev) => ({
      ...prev,
      whatsappNumbers: undefined,
      whatsappNumberRows: undefined,
    }));
  }

  function handleCancel() {
    const clean = buildFormFromMap(settingsQuery.data?.map);
    setForm(clean);
    setSavedSnapshot(normalizeFormSnapshot(clean));
    setFieldErrors({});
    setSaveError(null);
    setLastSavedNotice(null);
  }

  async function handleSaveCompanyInfo(e: React.FormEvent) {
    e.preventDefault();
    setSaveError(null);
    setLastSavedNotice(null);

    const errors = validateCompanyForm(form);
    if (hasValidationErrors(errors)) {
      setFieldErrors(errors);
      toast.error("Please fix the highlighted settings before saving.");
      return;
    }

    const cleanedForm: CompanyFormState = {
      companyName: form.companyName.trim(),
      companyTagline: form.companyTagline.trim(),
      businessEmail: form.businessEmail.trim(),
      primaryPhone: form.primaryPhone.replace(/\s+/g, " ").trim(),
      additionalPhones: form.additionalPhones
        .map((v) => v.replace(/\s+/g, " ").trim())
        .filter(Boolean),
      whatsappNumbers: form.whatsappNumbers
        .map((v) => v.replace(/\s+/g, " ").trim())
        .filter(Boolean),
      businessAddress: form.businessAddress.trim(),
      founderName: form.founderName.trim(),
      founderRole: form.founderRole.trim(),
    };

    const rowsToUpsert = [
      { key: "company_name", value: cleanedForm.companyName, is_public: true },
      { key: "company_tagline", value: cleanedForm.companyTagline, is_public: true },
      { key: "business_email", value: cleanedForm.businessEmail, is_public: true },
      { key: "primary_phone", value: cleanedForm.primaryPhone, is_public: true },
      {
        key: "additional_phones",
        value: JSON.stringify(cleanedForm.additionalPhones),
        is_public: true,
      },
      {
        key: "whatsapp_numbers",
        value: JSON.stringify(cleanedForm.whatsappNumbers),
        is_public: true,
      },
      { key: "business_address", value: cleanedForm.businessAddress, is_public: true },
      { key: "founder_name", value: cleanedForm.founderName, is_public: true },
      { key: "founder_role", value: cleanedForm.founderRole, is_public: true },
    ];

    setSaving(true);
    try {
      const { error } = await supabase
        .from("site_settings")
        .upsert(rowsToUpsert, { onConflict: "key" });

      if (error) throw error;

      setForm(cleanedForm);
      setSavedSnapshot(normalizeFormSnapshot(cleanedForm));
      setFieldErrors({});
      setLastSavedNotice(
        `Saved at ${new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`,
      );

      await logActivity({
        action: "settings.updated",
        entityType: "site_settings",
        description: `Updated business settings (${cleanedForm.companyName})`,
      });

      await refreshSettingsCache().catch((cacheErr) => {
        console.error("[settings] cache refresh failed", cacheErr);
      });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-site-settings"] }),
        qc.invalidateQueries({ queryKey: ["site-settings"] }),
      ]);
      await router.invalidate();
      toast.success("Business settings saved and published to the public website.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to save business settings.";
      setSaveError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleOwnerUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPhotoError(null);

    if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type)) {
      const msg = "Please choose a JPG, PNG, WebP, or AVIF image.";
      setPhotoError(msg);
      toast.error(msg);
      return;
    }

    if (file.size > MAX_OWNER_IMAGE_BYTES) {
      const msg = "Founder photo must be 5 MB or smaller.";
      setPhotoError(msg);
      toast.error(msg);
      return;
    }

    setUploadingPhoto(true);
    try {
      const url = await uploadMedia(file, "site");
      const { error } = await supabase
        .from("site_settings")
        .upsert({ key: "owner_image_url", value: url, is_public: true }, { onConflict: "key" });
      if (error) throw error;

      await logActivity({
        action: "settings.owner_photo_updated",
        entityType: "site_settings",
        entityId: "owner_image_url",
        description: "Updated founder portrait image",
      });

      await refreshSettingsCache().catch((cacheErr) => {
        console.error("[settings] cache refresh failed", cacheErr);
      });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-site-settings"] }),
        qc.invalidateQueries({ queryKey: ["setting-owner-image"] }),
        qc.invalidateQueries({ queryKey: ["site-settings"] }),
      ]);
      await router.invalidate();
      toast.success("Founder portrait updated.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to upload founder portrait.";
      setPhotoError(msg);
      toast.error(msg);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleResetOwnerPhoto() {
    setResettingPhoto(true);
    setPhotoError(null);
    try {
      const { error } = await supabase
        .from("site_settings")
        .delete()
        .eq("key", "owner_image_url");
      if (error) throw error;

      await logActivity({
        action: "settings.owner_photo_reset",
        entityType: "site_settings",
        entityId: "owner_image_url",
        description: "Restored default founder portrait image",
      });

      await refreshSettingsCache().catch((cacheErr) => {
        console.error("[settings] cache refresh failed", cacheErr);
      });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["admin-site-settings"] }),
        qc.invalidateQueries({ queryKey: ["setting-owner-image"] }),
        qc.invalidateQueries({ queryKey: ["site-settings"] }),
      ]);
      await router.invalidate();
      setResetPhotoConfirmOpen(false);
      toast.success("Default founder portrait restored.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to restore default portrait.";
      setPhotoError(msg);
      toast.error(msg);
    } finally {
      setResettingPhoto(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Settings"
        description="Manage public company contact information, WhatsApp enquiry lines, and the founder portrait displayed across the website."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {isDirty && (
              <Badge
                variant="outline"
                className="border-warning-border bg-warning-surface text-warning-foreground"
              >
                Unsaved changes
              </Badge>
            )}
            {lastSavedNotice && !isDirty && (
              <Badge
                variant="outline"
                className="border-success-border bg-success-surface text-success-foreground"
              >
                <CheckCircle2 className="mr-1 size-3.5" aria-hidden />
                {lastSavedNotice}
              </Badge>
            )}
          </div>
        }
      />

      {settingsQuery.isError ? (
        <ErrorState
          title="Could not load business settings"
          description={
            settingsQuery.error instanceof Error
              ? settingsQuery.error.message
              : "Unable to read public configuration from Supabase."
          }
          action={
            <Button onClick={() => settingsQuery.refetch()} variant="outline">
              <RotateCcw className="mr-2 size-4" aria-hidden />
              Retry
            </Button>
          }
        />
      ) : settingsQuery.isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <Skeleton className="h-[520px] rounded-xl xl:col-span-8" />
            <Skeleton className="h-[340px] rounded-xl xl:col-span-4" />
          </div>
        </div>
      ) : (
        <>
          {/* Overview Strip */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-card px-4 py-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Public Brand Name
              </p>
              <p className="mt-1 truncate font-display text-sm font-bold text-primary">
                {form.companyName.trim() || siteConfig.name}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card px-4 py-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Telephone Lines
              </p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums text-primary">
                {totalPhoneCount}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card px-4 py-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                WhatsApp Channels
              </p>
              <p className="mt-1 font-display text-lg font-bold tabular-nums text-primary">
                {totalWhatsAppCount}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card px-4 py-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                Last Synced
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-foreground">
                {settingsQuery.data?.latestUpdatedAt
                  ? formatDateTime(settingsQuery.data.latestUpdatedAt)
                  : "Default configuration"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
            {/* Section A: Company Information */}
            <form
              onSubmit={handleSaveCompanyInfo}
              noValidate
              className="rounded-xl border border-border bg-card xl:col-span-8"
            >
              <div className="flex flex-col gap-1 border-b border-border px-5 py-4 sm:px-6">
                <div className="flex items-center gap-2">
                  <Building2 className="size-4 text-brand-steel" aria-hidden />
                  <h2 className="font-display text-base font-bold text-primary">
                    Company Information
                  </h2>
                </div>
                <p className="text-sm text-muted-foreground">
                  Published to the public header, footer, contact pages, quotation desk, and legal
                  notices.
                </p>
              </div>

              <div className="space-y-6 p-5 sm:p-6">
                {saveError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-danger-border bg-danger-surface px-4 py-3 text-sm text-danger-foreground"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <span>{saveError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Company Display Name */}
                  <div className="space-y-2">
                    <Label htmlFor="company-name">
                      Company display name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="company-name"
                      value={form.companyName}
                      onChange={(e) => updateField("companyName", e.target.value)}
                      placeholder={siteConfig.name}
                      aria-invalid={Boolean(fieldErrors.companyName)}
                      disabled={saving}
                    />
                    {fieldErrors.companyName ? (
                      <p className="text-xs font-medium text-destructive">
                        {fieldErrors.companyName}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Shown in navigation branding, metadata, and legal documents.
                      </p>
                    )}
                  </div>

                  {/* Business Email */}
                  <div className="space-y-2">
                    <Label htmlFor="business-email">
                      Business email <span className="text-destructive">*</span>
                    </Label>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden
                      />
                      <Input
                        id="business-email"
                        type="email"
                        value={form.businessEmail}
                        onChange={(e) => updateField("businessEmail", e.target.value)}
                        placeholder={siteConfig.email}
                        className="pl-9"
                        aria-invalid={Boolean(fieldErrors.businessEmail)}
                        disabled={saving}
                      />
                    </div>
                    {fieldErrors.businessEmail ? (
                      <p className="text-xs font-medium text-destructive">
                        {fieldErrors.businessEmail}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Public email used for customer enquiries and policy notices.
                      </p>
                    )}
                  </div>
                </div>

                {/* Company Tagline */}
                <div className="space-y-2">
                  <Label htmlFor="company-tagline">
                    Company tagline <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="company-tagline"
                    value={form.companyTagline}
                    onChange={(e) => updateField("companyTagline", e.target.value)}
                    placeholder={siteConfig.tagline}
                    aria-invalid={Boolean(fieldErrors.companyTagline)}
                    disabled={saving}
                  />
                  {fieldErrors.companyTagline ? (
                    <p className="text-xs font-medium text-destructive">
                      {fieldErrors.companyTagline}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Short subtitle shown beneath the brand name across the website.
                    </p>
                  )}
                </div>

                {/* Primary Phone */}
                <div className="space-y-2">
                  <Label htmlFor="primary-phone">
                    Primary phone number <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <Phone
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden
                    />
                    <Input
                      id="primary-phone"
                      type="tel"
                      value={form.primaryPhone}
                      onChange={(e) => updateField("primaryPhone", e.target.value)}
                      placeholder={siteConfig.phone}
                      className="pl-9 font-mono tabular-nums"
                      aria-invalid={Boolean(fieldErrors.primaryPhone)}
                      disabled={saving}
                    />
                  </div>
                  {fieldErrors.primaryPhone ? (
                    <p className="text-xs font-medium text-destructive">
                      {fieldErrors.primaryPhone}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Dial link:{" "}
                      <span className="font-mono text-foreground">
                        {toTelHref(form.primaryPhone || siteConfig.phone)}
                      </span>
                    </p>
                  )}
                </div>

                {/* Additional Phone Lines */}
                <div className="space-y-3 rounded-lg border border-border bg-surface-sunken/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Label className="text-sm font-semibold text-primary">
                        Additional phone numbers
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Optional secondary telephone lines shown alongside your primary number.
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={addAdditionalPhone}
                      disabled={saving || form.additionalPhones.length >= 6}
                    >
                      <Plus className="mr-1.5 size-3.5" aria-hidden />
                      Add line
                    </Button>
                  </div>

                  {form.additionalPhones.length === 0 ? (
                    <p className="rounded-md border border-dashed border-border bg-card px-3 py-2.5 text-xs text-muted-foreground">
                      No additional telephone lines configured. Only the primary phone number will
                      appear publicly.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {form.additionalPhones.map((phone, idx) => {
                        const rowError = fieldErrors.additionalPhoneRows?.[idx];
                        return (
                          <div key={idx} className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Input
                                type="tel"
                                value={phone}
                                onChange={(e) => updateAdditionalPhone(idx, e.target.value)}
                                placeholder="e.g. 0816 535 5768"
                                aria-label={`Additional phone line ${idx + 1}`}
                                aria-invalid={Boolean(rowError)}
                                className="font-mono tabular-nums"
                                disabled={saving}
                              />
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                onClick={() => removeAdditionalPhone(idx)}
                                aria-label={`Remove additional phone line ${idx + 1}`}
                                className="shrink-0 text-muted-foreground hover:text-destructive"
                                disabled={saving}
                              >
                                <Trash2 className="size-4" aria-hidden />
                              </Button>
                            </div>
                            {rowError && (
                              <p className="text-xs font-medium text-destructive">{rowError}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* WhatsApp Numbers */}
                <div className="space-y-3 rounded-lg border border-border bg-surface-sunken/50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Label className="text-sm font-semibold text-primary">
                        WhatsApp numbers <span className="text-destructive">*</span>
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Used on the floating WhatsApp widget, contact page, and quotation follow-ups.
                        Line 1 is used as the default quick-chat destination.
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={addWhatsAppNumber}
                      disabled={saving || form.whatsappNumbers.length >= 6}
                    >
                      <Plus className="mr-1.5 size-3.5" aria-hidden />
                      Add WhatsApp line
                    </Button>
                  </div>

                  {fieldErrors.whatsappNumbers && !fieldErrors.whatsappNumberRows && (
                    <p className="text-xs font-medium text-destructive">
                      {fieldErrors.whatsappNumbers}
                    </p>
                  )}

                  <div className="space-y-2.5">
                    {form.whatsappNumbers.map((num, idx) => {
                      const rowError = fieldErrors.whatsappNumberRows?.[idx];
                      return (
                        <div key={idx} className="space-y-1">
                          <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                              <MessageCircle
                                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                aria-hidden
                              />
                              <Input
                                type="tel"
                                value={num}
                                onChange={(e) => updateWhatsAppNumber(idx, e.target.value)}
                                placeholder={idx === 0 ? "0803 318 5040" : "0901 330 8076"}
                                aria-label={`WhatsApp line ${idx + 1}`}
                                aria-invalid={Boolean(rowError)}
                                className="pl-9 font-mono tabular-nums"
                                disabled={saving}
                              />
                            </div>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              onClick={() => removeWhatsAppNumber(idx)}
                              aria-label={`Remove WhatsApp line ${idx + 1}`}
                              className="shrink-0 text-muted-foreground hover:text-destructive"
                              disabled={saving || form.whatsappNumbers.length <= 1}
                              title={
                                form.whatsappNumbers.length <= 1
                                  ? "At least one WhatsApp number is required"
                                  : "Remove WhatsApp line"
                              }
                            >
                              <Trash2 className="size-4" aria-hidden />
                            </Button>
                          </div>
                          {rowError ? (
                            <p className="text-xs font-medium text-destructive">{rowError}</p>
                          ) : (
                            num.trim() && (
                              <p className="text-[11px] text-muted-foreground">
                                Link target:{" "}
                                <span className="font-mono text-foreground">
                                  https://wa.me/{toWhatsAppDigits(num)}
                                </span>
                              </p>
                            )
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Business Address */}
                <div className="space-y-2">
                  <Label htmlFor="business-address">
                    Business address <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <MapPin
                      className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground"
                      aria-hidden
                    />
                    <Textarea
                      id="business-address"
                      rows={3}
                      value={form.businessAddress}
                      onChange={(e) => updateField("businessAddress", e.target.value)}
                      placeholder={siteConfig.address}
                      className="pl-9"
                      aria-invalid={Boolean(fieldErrors.businessAddress)}
                      disabled={saving}
                    />
                  </div>
                  {fieldErrors.businessAddress ? (
                    <p className="text-xs font-medium text-destructive">
                      {fieldErrors.businessAddress}
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Commercial yard / office address shown on Footer, Contact, and Legal pages.
                    </p>
                  )}
                </div>
              </div>

              {/* Save / Cancel Bar */}
              <div className="flex flex-col gap-3 border-t border-border bg-surface-sunken/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p className="text-xs text-muted-foreground">
                  {isDirty
                    ? "Changes are ready to publish. Save to update the live website."
                    : "All company details match the currently published public settings."}
                </p>
                <div className="flex items-center justify-end gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    disabled={!isDirty || saving}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={!isDirty || saving}>
                    {saving ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
                        Saving…
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 size-4" aria-hidden />
                        Save changes
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>

            {/* Section B: Founder Information */}
            <section className="rounded-xl border border-border bg-card xl:col-span-4">
              <div className="flex flex-col gap-1 border-b border-border px-5 py-4 sm:px-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <UserCheck className="size-4 text-brand-steel" aria-hidden />
                    <h2 className="font-display text-base font-bold text-primary">
                      Founder Information
                    </h2>
                  </div>
                  <Badge variant="outline" className="text-[11px]">
                    {ownerImageUrl ? "Custom portrait" : "Default portrait"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Shown in the Founder Introduction section and About Us page.
                </p>
              </div>

              <div className="space-y-5 p-5 sm:p-6">
                <div className="space-y-3 rounded-lg border border-border bg-surface-sunken/50 p-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="founder-name">
                      Founder name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="founder-name"
                      value={form.founderName}
                      onChange={(e) => updateField("founderName", e.target.value)}
                      placeholder={siteConfig.founder.name}
                      aria-invalid={Boolean(fieldErrors.founderName)}
                      disabled={saving}
                    />
                    {fieldErrors.founderName && (
                      <p className="text-xs font-medium text-destructive">
                        {fieldErrors.founderName}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="founder-role">
                      Founder role / title <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="founder-role"
                      value={form.founderRole}
                      onChange={(e) => updateField("founderRole", e.target.value)}
                      placeholder={siteConfig.founder.role}
                      aria-invalid={Boolean(fieldErrors.founderRole)}
                      disabled={saving}
                    />
                    {fieldErrors.founderRole && (
                      <p className="text-xs font-medium text-destructive">
                        {fieldErrors.founderRole}
                      </p>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Click <span className="font-semibold text-foreground">Save changes</span> on the
                    left to publish founder name and role updates.
                  </p>
                </div>

                {photoError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-danger-border bg-danger-surface px-3.5 py-2.5 text-xs text-danger-foreground"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <span>{photoError}</span>
                  </div>
                )}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-start xl:flex-col">
                  <div className="aspect-[4/5] w-40 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary">
                    <img
                      src={ownerImageUrl || ownerFallback}
                      alt={form.founderName || siteConfig.founder.name}
                      className="size-full object-cover object-top"
                    />
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <Label
                        htmlFor="owner-image"
                        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3.5 text-sm font-medium transition-colors hover:bg-accent"
                      >
                        {uploadingPhoto ? (
                          <Loader2 className="size-4 animate-spin" aria-hidden />
                        ) : (
                          <ImagePlus className="size-4" aria-hidden />
                        )}
                        {uploadingPhoto ? "Uploading…" : "Upload new photo"}
                      </Label>
                      <input
                        id="owner-image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="hidden"
                        disabled={uploadingPhoto || resettingPhoto}
                        onChange={handleOwnerUpload}
                      />

                      {ownerImageUrl && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setResetPhotoConfirmOpen(true)}
                          disabled={uploadingPhoto || resettingPhoto}
                        >
                          <RotateCcw className="mr-1.5 size-3.5" aria-hidden />
                          Restore default
                        </Button>
                      )}
                    </div>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      JPG, PNG, WebP, or AVIF up to 5 MB. Uploads are saved and published to the
                      public website immediately.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </>
      )}

      {/* Restore Default Portrait Confirmation */}
      <AlertDialog open={resetPhotoConfirmOpen} onOpenChange={setResetPhotoConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore default founder portrait?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the custom portrait setting and restores the built-in default photograph
              for {form.founderName || siteConfig.founder.name}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={resettingPhoto}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleResetOwnerPhoto} disabled={resettingPhoto}>
              {resettingPhoto ? "Restoring…" : "Restore default"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Unsaved Changes Guard Dialog */}
      <AlertDialog open={blocker.status === "blocked"}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved settings changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved edits in Business Settings. If you leave this page now, those
              changes will not be published.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => blocker.reset?.()}>
              Stay on page
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => blocker.proceed?.()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Discard &amp; leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}