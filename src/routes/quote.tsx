import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { createScope, createTimeline, svg } from "animejs";
import { z } from "zod";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  Phone,
  RotateCcw,
} from "lucide-react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { PageHeaderBand } from "@/components/site/PageHeaderBand";
import { AnimatedButton } from "@/components/ui/animated-button";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getQuoteFormToken, submitQuote } from "@/lib/quotes.functions";
import { getSiteSettingsFromMatches, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { cn } from "@/lib/utils";

const quoteSearchSchema = z.object({
  product: z.string().optional(),
  category: z.string().optional(),
});

const PHONE_PATTERN = /^[+()\d\s.-]{7,20}$/;

const formSchema = z.object({
  customer_name: z.string().trim().min(1, "Enter your full name.").max(120, "Name is too long."),
  company: z.string().trim().max(160, "Company name is too long."),
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address.")
    .max(255, "Email is too long."),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || PHONE_PATTERN.test(v), "Enter a valid phone number.")
    .refine((v) => v.length <= 20, "Phone number is too long."),
  product_id: z.string(),
  product_name: z.string().trim().min(1, "Select or enter a product or material range.").max(200),
  category: z.string().trim().max(120),
  quantity: z
    .string()
    .trim()
    .refine((v) => v === "" || (Number.isFinite(Number(v)) && Number(v) > 0), {
      message: "Enter a quantity greater than 0, or leave blank.",
    }),
  dimensions: z.string().trim().max(200, "Keep dimensions under 200 characters."),
  delivery_location: z.string().trim().max(200, "Keep location under 200 characters."),
  urgency: z.enum(["low", "normal", "high", "urgent"]),
  notes: z.string().trim().max(2000, "Keep notes under 2,000 characters."),
});

type FormValues = z.infer<typeof formSchema>;
type FieldErrors = Partial<Record<keyof FormValues, string>>;

const URGENCY_OPTIONS: { value: FormValues["urgency"]; label: string; hint: string }[] = [
  { value: "low", label: "Planning", hint: "Budgeting / tender" },
  { value: "normal", label: "Standard", hint: "Active order" },
  { value: "high", label: "Priority", hint: "Site waiting" },
  { value: "urgent", label: "Urgent", hint: "Immediate dispatch" },
];

export const Route = createFileRoute("/quote")({
  validateSearch: (search: Record<string, unknown>) => quoteSearchSchema.parse(search),
  loader: async () => {
    const { getCatalog } = await import("@/lib/catalog.functions");
    return getCatalog();
  },
  head: ({ matches }) => {
    const settings = getSiteSettingsFromMatches(matches);
    const title = `Request a Quote | ${settings.name}`;
    const description =
      `Submit structured steel and building material quotation requests to ${settings.name} with sizes, quantities, delivery location and urgency.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: QuotePage,
});

function QuotePage() {
  const settings = useSiteSettings();
  const { categories, products } = Route.useLoaderData();
  const search = Route.useSearch();
  const confirmRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const inFlight = useRef(false);
  const feedbackId = useId();

  const categoryById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  );

  const preselected = useMemo(() => {
    if (!search.product) return null;
    return products.find((p) => p.id === search.product || p.slug === search.product) ?? null;
  }, [products, search.product]);

  const [values, setValues] = useState<FormValues>(() => ({
    customer_name: "",
    company: "",
    email: "",
    phone: "",
    product_id: preselected?.id ?? "__custom__",
    product_name: preselected?.name ?? "",
    category:
      (preselected?.category_id ? categoryById.get(preselected.category_id)?.name : "") ||
      search.category ||
      "",
    quantity: "",
    dimensions: "",
    delivery_location: "",
    urgency: "normal",
    notes: "",
  }));

  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");

  useEffect(() => {
    let cancelled = false;
    getQuoteFormToken()
      .then((res) => {
        if (!cancelled) setToken(res.token);
      })
      .catch(() => {
        /* surfaced cleanly at submit */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!preselected && !search.category) return;
    setValues((v) => ({
      ...v,
      product_id: preselected?.id ?? v.product_id,
      product_name: preselected?.name ?? v.product_name,
      category:
        (preselected?.category_id ? categoryById.get(preselected.category_id)?.name : "") ||
        search.category ||
        v.category,
    }));
  }, [preselected, search.category, categoryById]);

  // Anime.js confirmation draw trace when quote submits cleanly
  useEffect(() => {
    if (status !== "success") return;
    const root = confirmRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scope = createScope({ root });
    scope.add(() => {
      const tl = createTimeline({ defaults: { duration: 640, ease: "outExpo" } });
      const drawables = svg.createDrawable('[data-quote-done="check"]');
      if (drawables.length > 0) {
        tl.add(drawables, { draw: ["0 0", "0 1"], duration: 620 });
      }
    });
    return () => scope.revert();
  }, [status]);

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function handleProductSelect(id: string) {
    if (id === "__custom__") {
      setValues((v) => ({ ...v, product_id: "__custom__" }));
      return;
    }
    const found = products.find((p) => p.id === id);
    if (!found) return;
    const catName = found.category_id ? categoryById.get(found.category_id)?.name ?? "" : "";
    setValues((v) => ({
      ...v,
      product_id: found.id,
      product_name: found.name,
      category: catName || v.category,
    }));
    if (errors.product_name) setErrors((e) => ({ ...e, product_name: undefined }));
  }

  async function handleSubmit(e: React.FormEvent) {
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
        "The quotation security check is still loading. Wait a moment or reload and try again.",
      );
      setStatus("error");
      return;
    }

    inFlight.current = true;
    setStatus("submitting");
    setServerError("");

    try {
      const v = parsed.data;
      const validProductId =
        v.product_id && v.product_id !== "__custom__" ? v.product_id : undefined;

      const result = await submitQuote({
        data: {
          customer_name: v.customer_name,
          company: v.company || undefined,
          email: v.email,
          phone: v.phone || undefined,
          product_id: validProductId,
          product_name: v.product_name,
          category: v.category || undefined,
          quantity: v.quantity ? Number(v.quantity) : undefined,
          dimensions: v.dimensions || undefined,
          delivery_location: v.delivery_location || undefined,
          urgency: v.urgency,
          notes: v.notes || undefined,
          form_token: token,
          hp_company_url: honeypot,
        },
      });
      setReference(result.quote_number ?? null);
      setStatus("success");
      toast.success("Quotation request submitted.");
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Your quote request could not be sent. Please try again.";
      setServerError(message);
      setStatus("error");
      toast.error(message);
    } finally {
      inFlight.current = false;
    }
  }

  function startNewRequest() {
    setValues({
      customer_name: values.customer_name,
      company: values.company,
      email: values.email,
      phone: values.phone,
      product_id: "__custom__",
      product_name: "",
      category: "",
      quantity: "",
      dimensions: "",
      delivery_location: values.delivery_location,
      urgency: "normal",
      notes: "",
    });
    setReference(null);
    setStatus("idle");
    getQuoteFormToken()
      .then((res) => setToken(res.token))
      .catch(() => {});
  }

  return (
    <PublicPageShell>
      <PageHeaderBand
        surface="cobalt"
        crumbs={[{ label: "Home", to: "/" }, { label: "Request a Quote" }]}
        eyebrow="Commercial Quotation Desk"
        title="Request an itemised steel & materials quotation"
        description="Select a product from our active catalogue or specify custom sizes, grades, quantity and delivery location. All requests route straight to our sales team."
        rightSlot={
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link
              to="/products"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-sm border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
            >
              <span>Browse Catalogue</span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        }
      />

      <section aria-labelledby="quote-desk-heading" className="bg-surface py-14 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left guidance column */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-sm border border-border bg-surface-sunken p-6">
                <div className="flex items-center gap-2.5 text-brand">
                  <ClipboardList className="size-5" aria-hidden />
                  <h2 id="quote-desk-heading" className="font-display text-lg font-extrabold text-ink">
                    What helps us quote faster
                  </h2>
                </div>
                <ul className="mt-4 divide-y divide-border text-sm text-muted-foreground">
                  <li className="py-2.5">Exact steel profile, pipe nominal bore, or sheet gauge</li>
                  <li className="py-2.5">Estimated quantity in lengths, sheets or tonnes</li>
                  <li className="py-2.5">Site destination for haulage planning</li>
                  <li className="pt-2.5">Target delivery window or tender deadline</li>
                </ul>
              </div>

              <div className="rounded-sm border border-border bg-surface p-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-brand-steel">
                  Direct Assistance
                </p>
                <p className="mt-2 font-display text-base font-bold text-ink">
                  Need urgent pricing over the phone?
                </p>
                <div className="mt-4 flex flex-col gap-2.5">
                  {settings.phones.map((p) => (
                    <a
                      key={`${p.label}-${p.href}`}
                      href={p.href}
                      className="inline-flex h-10 items-center justify-between gap-2 rounded-sm border border-border px-3.5 text-sm font-semibold tabular-nums text-ink transition-colors hover:border-brand hover:text-brand"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Phone className="size-4 text-brand-steel" aria-hidden />
                        <span>{p.display}</span>
                      </span>
                      <span className="text-xs font-normal text-muted-foreground">{p.label}</span>
                    </a>
                  ))}
                  {settings.whatsappNumbers.map((w) => (
                    <a
                      key={`${w.label}-${w.number}`}
                      href={whatsappLink(
                        `Hello ${settings.shortName}, I'd like to request a commercial quotation.`,
                        w.number,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center justify-between gap-2 rounded-sm border border-border px-3.5 text-sm font-semibold tabular-nums text-ink transition-colors hover:border-brand hover:text-brand"
                    >
                      <span className="inline-flex items-center gap-2">
                        <MessageCircle className="size-4 text-whatsapp" aria-hidden />
                        <span>{w.display}</span>
                      </span>
                      <span className="text-xs font-normal text-muted-foreground">{w.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </aside>

            {/* Right form / confirmation column */}
            <div className="lg:col-span-8">
              {status === "success" ? (
                <div
                  ref={confirmRef}
                  role="status"
                  aria-live="polite"
                  className="rounded-sm border border-success-border bg-surface-sunken p-8 sm:p-10"
                >
                  <div className="flex items-start gap-4">
                    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-10 shrink-0 text-success">
                      <circle
                        data-quote-done="check"
                        cx="18"
                        cy="18"
                        r="15"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <path
                        data-quote-done="check"
                        d="M11.5 18.5 16 23l9-9.5"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <div>
                      <h3 className="font-display text-2xl font-extrabold text-ink">
                        Quotation request logged
                      </h3>
                      <p className="mt-2 text-base leading-relaxed text-muted-foreground">
                        Thank you, {values.customer_name}. Our sales team has received your enquiry
                        for <strong className="font-semibold text-ink">{values.product_name}</strong>{" "}
                        and will respond to <span className="font-medium text-ink">{values.email}</span>.
                      </p>
                    </div>
                  </div>

                  {reference && (
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-surface px-4 py-3">
                      <div>
                        <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                          Quote Reference
                        </span>
                        <span className="font-mono text-lg font-bold tabular-nums text-ink">
                          {reference}
                        </span>
                      </div>
                      <CopyButton value={reference} label="Copy quote reference" surface="light" />
                    </div>
                  )}

                  <div className="mt-7 flex flex-wrap gap-3">
                    <AnimatedButton
                      type="button"
                      variant="brand"
                      size="lg"
                      onClick={startNewRequest}
                      className="h-11 rounded-sm px-6"
                    >
                      <RotateCcw className="size-4" aria-hidden />
                      <span>Submit another item</span>
                    </AnimatedButton>
                    <a
                      href={whatsappLink(
                        `Hello ${settings.shortName}, I just submitted quote request${
                          reference ? ` ${reference}` : ""
                        } for ${values.product_name}.`,
                        settings.whatsappNumber,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-sm border border-border-strong bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
                    >
                      <MessageCircle className="size-4 text-whatsapp" aria-hidden />
                      <span>Follow up on WhatsApp</span>
                    </a>
                  </div>
                </div>
              ) : (
                <form
                  ref={formRef}
                  onSubmit={handleSubmit}
                  noValidate
                  aria-busy={status === "submitting"}
                  aria-describedby={status === "error" ? feedbackId : undefined}
                  className="rounded-sm border border-border bg-surface-sunken p-6 sm:p-9"
                >
                  <div className="mb-7 border-b border-border pb-4">
                    <h3 className="font-display text-xl font-extrabold text-ink">
                      Material &amp; Project Details
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Complete the specification fields below for accurate pricing and availability.
                    </p>
                  </div>

                  {/* Honeypot field */}
                  <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
                    <label htmlFor="qd-hp">Leave blank</label>
                    <input
                      id="qd-hp"
                      name="hp_company_url"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {/* Contact Section */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="qd-name" label="Full name *" error={errors.customer_name}>
                      <Input
                        id="qd-name"
                        name="customer_name"
                        autoComplete="name"
                        maxLength={120}
                        value={values.customer_name}
                        onChange={(e) => set("customer_name", e.target.value)}
                        aria-invalid={!!errors.customer_name}
                        aria-describedby={errors.customer_name ? "qd-name-err" : undefined}
                        className="h-11 rounded-sm bg-surface"
                        placeholder="Engr. Tunde Adeyemi"
                      />
                    </Field>
                    <Field id="qd-company" label="Company / Project (optional)" error={errors.company}>
                      <Input
                        id="qd-company"
                        name="company"
                        autoComplete="organization"
                        maxLength={160}
                        value={values.company}
                        onChange={(e) => set("company", e.target.value)}
                        aria-invalid={!!errors.company}
                        aria-describedby={errors.company ? "qd-company-err" : undefined}
                        className="h-11 rounded-sm bg-surface"
                        placeholder="Company or site name"
                      />
                    </Field>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <Field id="qd-email" label="Email address *" error={errors.email}>
                      <Input
                        id="qd-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        maxLength={255}
                        value={values.email}
                        onChange={(e) => set("email", e.target.value)}
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? "qd-email-err" : undefined}
                        className="h-11 rounded-sm bg-surface"
                        placeholder="procurement@company.com"
                      />
                    </Field>
                    <Field id="qd-phone" label="Phone number" error={errors.phone}>
                      <Input
                        id="qd-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={20}
                        value={values.phone}
                        onChange={(e) => set("phone", e.target.value)}
                        aria-invalid={!!errors.phone}
                        aria-describedby={errors.phone ? "qd-phone-err" : undefined}
                        className="h-11 rounded-sm bg-surface tabular-nums"
                        placeholder="+234 803 000 0000"
                      />
                    </Field>
                  </div>

                  {/* Product Selection */}
                  <div className="mt-7 border-t border-border pt-6">
                    <div className="grid gap-5 sm:grid-cols-2">
                      {products.length > 0 && (
                        <div className="grid gap-1.5 sm:col-span-2">
                          <Label htmlFor="qd-catalog" className="text-sm font-semibold text-ink">
                            Select from live catalogue (optional)
                          </Label>
                          <Select value={values.product_id} onValueChange={handleProductSelect}>
                            <SelectTrigger id="qd-catalog" className="h-11 rounded-sm bg-surface">
                              <SelectValue placeholder="Choose a catalogue product or specify custom…" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="__custom__">
                                Custom / multiple items (specify below)
                              </SelectItem>
                              {products.slice(0, 80).map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                  {p.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      <Field
                        id="qd-product-name"
                        label="Product / Material Name *"
                        error={errors.product_name}
                      >
                        <Input
                          id="qd-product-name"
                          name="product_name"
                          maxLength={200}
                          value={values.product_name}
                          onChange={(e) => set("product_name", e.target.value)}
                          aria-invalid={!!errors.product_name}
                          aria-describedby={errors.product_name ? "qd-product-name-err" : undefined}
                          className="h-11 rounded-sm bg-surface"
                          placeholder="e.g. Galvanized Steel Pipes, H-Beam 200x200…"
                        />
                      </Field>

                      <Field id="qd-category" label="Product Range / Category" error={errors.category}>
                        <Input
                          id="qd-category"
                          name="category"
                          maxLength={120}
                          value={values.category}
                          onChange={(e) => set("category", e.target.value)}
                          aria-invalid={!!errors.category}
                          aria-describedby={errors.category ? "qd-category-err" : undefined}
                          className="h-11 rounded-sm bg-surface"
                          placeholder="e.g. Steel Pipes, Structural Steel"
                        />
                      </Field>
                    </div>

                    <div className="mt-5 grid gap-5 sm:grid-cols-3">
                      <Field id="qd-qty" label="Quantity (optional)" error={errors.quantity}>
                        <Input
                          id="qd-qty"
                          name="quantity"
                          inputMode="decimal"
                          value={values.quantity}
                          onChange={(e) => set("quantity", e.target.value)}
                          aria-invalid={!!errors.quantity}
                          aria-describedby={errors.quantity ? "qd-qty-err" : undefined}
                          className="h-11 rounded-sm bg-surface tabular-nums"
                          placeholder="e.g. 120"
                        />
                      </Field>
                      <Field id="qd-dim" label="Dimensions / Thickness" error={errors.dimensions}>
                        <Input
                          id="qd-dim"
                          name="dimensions"
                          maxLength={200}
                          value={values.dimensions}
                          onChange={(e) => set("dimensions", e.target.value)}
                          className="h-11 rounded-sm bg-surface"
                          placeholder="e.g. 4mm x 6m"
                        />
                      </Field>
                      <Field id="qd-loc" label="Delivery Location" error={errors.delivery_location}>
                        <Input
                          id="qd-loc"
                          name="delivery_location"
                          maxLength={200}
                          value={values.delivery_location}
                          onChange={(e) => set("delivery_location", e.target.value)}
                          className="h-11 rounded-sm bg-surface"
                          placeholder="e.g. Lekki, Lagos"
                        />
                      </Field>
                    </div>
                  </div>

                  {/* Urgency */}
                  <div className="mt-6">
                    <span className="block text-sm font-semibold text-ink">Order Timeline</span>
                    <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {URGENCY_OPTIONS.map((opt) => {
                        const active = values.urgency === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => set("urgency", opt.value)}
                            aria-pressed={active}
                            className={cn(
                              "flex cursor-pointer flex-col items-start rounded-sm border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                              active
                                ? "border-brand bg-brand text-white"
                                : "border-border bg-surface text-ink hover:border-brand-steel",
                            )}
                          >
                            <span className="text-xs font-bold">{opt.label}</span>
                            <span
                              className={cn(
                                "mt-0.5 text-[11px]",
                                active ? "text-white/80" : "text-muted-foreground",
                              )}
                            >
                              {opt.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-6">
                    <Field
                      id="qd-notes"
                      label="Additional Notes or Schedule Items"
                      error={errors.notes}
                    >
                      <Textarea
                        id="qd-notes"
                        name="notes"
                        rows={4}
                        maxLength={2000}
                        value={values.notes}
                        onChange={(e) => set("notes", e.target.value)}
                        aria-invalid={!!errors.notes}
                        aria-describedby={errors.notes ? "qd-notes-err" : undefined}
                        className="rounded-sm bg-surface"
                        placeholder="List extra sizes, grades, unit measurements (lengths, sheets, tonnes) or offloading constraints…"
                      />
                    </Field>
                  </div>

                  {status === "error" && (
                    <div
                      id={feedbackId}
                      role="alert"
                      className="mt-5 flex items-start gap-2.5 rounded-sm border border-danger-border bg-danger-surface px-4 py-3 text-sm font-medium text-danger-foreground"
                    >
                      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                      <span>{serverError}</span>
                    </div>
                  )}

                  <AnimatedButton
                    type="submit"
                    variant="brand"
                    size="xl"
                    loading={status === "submitting"}
                    className="mt-7 w-full rounded-sm"
                  >
                    {status !== "submitting" && <CheckCircle2 className="size-4" aria-hidden />}
                    <span>{status === "submitting" ? "Submitting Quote…" : "Submit Quotation Request"}</span>
                  </AnimatedButton>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </Label>
      {children}
      {error && (
        <p id={`${id}-err`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
