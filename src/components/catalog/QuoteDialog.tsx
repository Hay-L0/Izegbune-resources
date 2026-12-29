import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { getQuoteFormToken, submitQuote } from "@/lib/quotes.functions";
import { whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";

export type QuoteProduct = {
  id: string;
  name: string;
  category?: string | null;
};

const formSchema = z.object({
  customer_name: z.string().trim().min(1, "Enter your name.").max(120, "Name is too long."),
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address.")
    .max(255, "Email is too long."),
  phone: z
    .string()
    .trim()
    .min(1, "Enter a phone number.")
    .regex(/^[+()\d\s-]{7,20}$/, "Enter a valid phone number, for example +234 803 000 0000."),
  quantity: z
    .string()
    .trim()
    .refine((v) => v === "" || (Number.isFinite(Number(v)) && Number(v) > 0), {
      message: "Enter a quantity greater than 0, or leave it blank.",
    }),
  notes: z.string().trim().max(2000, "Keep your message under 2,000 characters."),
});

type FormValues = z.infer<typeof formSchema>;
type FieldErrors = Partial<Record<keyof FormValues, string>>;

const emptyValues: FormValues = {
  customer_name: "",
  email: "",
  phone: "",
  quantity: "",
  notes: "",
};

type Props = {
  product: QuoteProduct | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function QuoteDialog({ product, open, onOpenChange }: Props) {
  return (
    <Dialog open={open && !!product} onOpenChange={onOpenChange}>
      <DialogContent className="izems-public max-h-[92svh] overflow-y-auto sm:max-w-lg">
        {product && <QuoteForm product={product} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function QuoteForm({ product, onDone }: { product: QuoteProduct; onDone: () => void }) {
  const settings = useSiteSettings();
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  // Signed token proving the form was opened; the server rejects submissions without it.
  const [token, setToken] = useState<string | null>(null);
  // Honeypot: invisible to people. Bots that fill every field give themselves away.
  const [honeypot, setHoneypot] = useState("");
  // A ref (not state) so a fast double click cannot start two submissions.
  const inFlight = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    let cancelled = false;
    getQuoteFormToken()
      .then((r) => {
        if (!cancelled) setToken(r.token);
      })
      .catch(() => {
        /* handled at submit time with a clear message */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (inFlight.current) return;

    const parsed = formSchema.safeParse(values);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormValues;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      const firstKey = (Object.keys(next) as (keyof FormValues)[])[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      return;
    }

    if (!token) {
      setServerError(
        "The form is still loading or could not start. Please wait a moment, or reload the page and try again.",
      );
      setStatus("error");
      return;
    }

    inFlight.current = true;
    setStatus("submitting");
    setServerError("");
    try {
      const v = parsed.data;
      const result = await submitQuote({
        data: {
          customer_name: v.customer_name,
          email: v.email,
          phone: v.phone,
          product_id: product.id,
          product_name: product.name,
          category: product.category ?? undefined,
          quantity: v.quantity ? Number(v.quantity) : undefined,
          notes: v.notes || undefined,
          urgency: "normal",
          form_token: token,
          hp_company_url: honeypot,
        },
      });
      setReference(result.quote_number ?? null);
      setStatus("success");
    } catch (err) {
      setServerError(
        err instanceof Error && err.message
          ? err.message
          : "Your request could not be sent. Please try again.",
      );
      setStatus("error");
    } finally {
      inFlight.current = false;
    }
  }

  if (status === "success") {
    return (
      <div className="py-2 text-center">
        <CheckCircle2 className="mx-auto size-12 text-steel" aria-hidden />
        <DialogTitle className="mt-4 font-display text-2xl font-extrabold text-ink">
          Quote request sent
        </DialogTitle>
        <DialogDescription className="mt-3 text-base text-ink/75">
          Thank you. Our team will reply to {values.email.trim()} with pricing and availability for{" "}
          {product.name}.
        </DialogDescription>
        {reference && (
          <div className="mx-auto mt-4 inline-flex items-center gap-3 rounded-sm border border-border bg-surface-sunken px-3.5 py-2">
            <span className="font-mono text-sm font-bold tabular-nums text-ink">{reference}</span>
            <CopyButton value={reference} label="Copy quote reference" surface="light" />
          </div>
        )}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href={whatsappLink(
              `Hello ${settings.shortName}, I just sent a quote request for ${product.name}${
                reference ? ` (ref ${reference})` : ""
              }.`,
              settings.whatsappNumber,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-ink/30 px-5 text-sm font-semibold text-ink hover:bg-mist"
          >
            <MessageCircle className="size-4" aria-hidden /> Follow up on WhatsApp
          </a>
          <button
            type="button"
            onClick={onDone}
            className="inline-flex h-11 items-center justify-center rounded-md bg-brand px-6 text-sm font-semibold text-white hover:bg-ink"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <>
      <DialogHeader>
        <DialogTitle className="font-display text-2xl font-extrabold text-ink">
          Request a quote
        </DialogTitle>
        <DialogDescription className="text-base text-ink/75">
          For <span className="font-semibold text-ink">{product.name}</span>. We reply with pricing
          and availability.
        </DialogDescription>
      </DialogHeader>

      <form
        ref={formRef}
        onSubmit={onSubmit}
        noValidate
        aria-busy={submitting}
        className="mt-2 grid gap-5"
      >
        {/* Honeypot field: hidden from people and assistive tech, never tab-focusable. */}
        <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
          <label htmlFor="q-hp">Leave this field empty</label>
          <input
            id="q-hp"
            name="hp_company_url"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <Field id="q-name" label="Full name" error={errors.customer_name}>
          <Input
            id="q-name"
            name="customer_name"
            autoComplete="name"
            maxLength={120}
            value={values.customer_name}
            onChange={(e) => set("customer_name", e.target.value)}
            aria-invalid={!!errors.customer_name}
            aria-describedby={errors.customer_name ? "q-name-err" : undefined}
            className="h-11 border-alloy text-base"
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="q-email" label="Email" error={errors.email}>
            <Input
              id="q-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={255}
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "q-email-err" : undefined}
              className="h-11 border-alloy text-base"
            />
          </Field>
          <Field id="q-phone" label="Phone" error={errors.phone}>
            <Input
              id="q-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={20}
              value={values.phone}
              onChange={(e) => set("phone", e.target.value)}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? "q-phone-err" : undefined}
              className="h-11 border-alloy text-base"
            />
          </Field>
        </div>

        <Field
          id="q-qty"
          label="Quantity (optional)"
          error={errors.quantity}
          hint="Add the unit, such as lengths or tonnes, in your message."
        >
          <Input
            id="q-qty"
            name="quantity"
            inputMode="decimal"
            value={values.quantity}
            onChange={(e) => set("quantity", e.target.value)}
            aria-invalid={!!errors.quantity}
            aria-describedby={errors.quantity ? "q-qty-err" : "q-qty-hint"}
            className="h-11 border-alloy text-base"
          />
        </Field>

        <Field id="q-notes" label="Message (optional)" error={errors.notes}>
          <Textarea
            id="q-notes"
            name="notes"
            rows={4}
            maxLength={2000}
            value={values.notes}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="Sizes, grades, delivery location, timeline…"
            aria-invalid={!!errors.notes}
            aria-describedby={errors.notes ? "q-notes-err" : undefined}
            className="border-alloy text-base"
          />
        </Field>

        {status === "error" && (
          <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-ink"
          >
            <p className="font-semibold">Your request was not sent.</p>
            <p className="mt-1">
              {serverError} You can also{" "}
              <a
                className="font-semibold text-brand underline"
                href={whatsappLink(
                  `Hello ${settings.shortName}, I'd like a quote for ${product.name}.`,
                  settings.whatsappNumber,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                message us on WhatsApp
              </a>
              .
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-brand px-6 text-base font-semibold text-white transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden /> Sending…
            </>
          ) : status === "error" ? (
            "Try again"
          ) : (
            "Send quote request"
          )}
        </button>
      </form>
    </>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </Label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-ink/60">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className={cn("text-sm font-medium text-destructive")}>
          {error}
        </p>
      )}
    </div>
  );
}
