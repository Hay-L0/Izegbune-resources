import { useId, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { PageHeaderBand } from "@/components/site/PageHeaderBand";
import { AnimatedButton } from "@/components/ui/animated-button";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { claims, resolveClaim } from "@/lib/company-claims";
import { submitContact } from "@/lib/contact.functions";
import { formatShortLocation, getSiteSettingsFromMatches, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const initialForm = { name: "", email: "", phone: "", message: "" };

export const Route = createFileRoute("/contact")({
  head: ({ matches }) => {
    const settings = getSiteSettingsFromMatches(matches);
    const title = `Contact Us | ${settings.name}`;
    const description = `Contact ${settings.name} at ${settings.address} by phone, email, WhatsApp or direct enquiry form.`;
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
  component: ContactPage,
});

function ContactPage() {
  const settings = useSiteSettings();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<
    { status: "idle" } | { status: "error"; message: string } | { status: "success"; message: string }
  >({ status: "idle" });
  const feedbackId = useId();
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const hours = resolveClaim(claims.workingHours);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
    };

    if (!cleaned.name) {
      setFeedback({ status: "error", message: "Please enter your full name." });
      return;
    }
    if (!cleaned.email || !EMAIL_PATTERN.test(cleaned.email)) {
      setFeedback({ status: "error", message: "Please enter a valid email address." });
      return;
    }
    if (!cleaned.message) {
      setFeedback({ status: "error", message: "Please tell us what products or details you need." });
      return;
    }

    setLoading(true);
    setFeedback({ status: "idle" });

    try {
      await submitContact({ data: cleaned });
      const msg = "Thank you! Your message has been sent. We'll be in touch soon.";
      setFeedback({ status: "success", message: msg });
      toast.success(msg);
      setForm(initialForm);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setFeedback({ status: "error", message: msg });
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicPageShell>
      <PageHeaderBand
        surface="mist"
        crumbs={[{ label: "Home", to: "/" }, { label: "Contact" }]}
        eyebrow="Office & Trade Desk"
        title="Speak with our commercial desk"
        description={`Reach our office in ${formatShortLocation(settings.address)} by phone, email, WhatsApp or message form. Need itemised product pricing? Use our dedicated Quotation Desk.`}
        rightSlot={
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <AnimatedButton asChild variant="brand" size="lg" className="h-11 rounded-sm px-6">
              <Link to="/quote">
                <span>Open Quotation Desk</span>
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </AnimatedButton>
            <a
              href={whatsappLink(undefined, settings.whatsappNumber, settings.shortName)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-sm border border-border-strong bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MessageCircle className="size-4 text-whatsapp" aria-hidden />
              <span>WhatsApp Desk</span>
            </a>
          </div>
        }
      />

      <section aria-labelledby="contact-desk-heading" className="bg-surface py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Direct Directory with Copy Controls */}
            <div className="lg:col-span-5">
              <h2
                id="contact-desk-heading"
                className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
              >
                Direct contact channels
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                Every enquiry goes directly to {settings.founder.name} and the {settings.shortName} sales team.
              </p>

              <ul className="mt-8 divide-y divide-border border-y border-border">
                <li className="flex items-start justify-between gap-4 py-5">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-brand-steel" aria-hidden />
                    <div>
                      <p className="font-display text-sm font-bold text-ink">Office Address</p>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {settings.address}
                      </p>
                    </div>
                  </div>
                  <CopyButton
                    value={settings.address}
                    label="Copy office address"
                    surface="light"
                  />
                </li>

                <li className="py-5">
                  <div className="flex items-start gap-3.5">
                    <Phone className="mt-0.5 size-5 shrink-0 text-brand-steel" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold text-ink">Telephone</p>
                      <ul className="mt-2 space-y-2">
                        {settings.phones.map((p) => (
                          <li
                            key={`${p.label}-${p.href}`}
                            className="flex items-center justify-between gap-3"
                          >
                            <a
                              href={p.href}
                              className="inline-flex items-baseline gap-2 text-sm font-semibold tabular-nums text-brand hover:underline"
                            >
                              <span>{p.display}</span>
                              <span className="text-xs font-normal text-muted-foreground">
                                ({p.label})
                              </span>
                            </a>
                            <CopyButton
                              value={p.display}
                              label={`Copy ${p.label.toLowerCase()} ${p.display}`}
                              surface="light"
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>

                <li className="flex items-start justify-between gap-4 py-5">
                  <div className="flex items-start gap-3.5">
                    <Mail className="mt-0.5 size-5 shrink-0 text-brand-steel" aria-hidden />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-ink">Email</p>
                      <a
                        href={`mailto:${settings.email}`}
                        className="mt-1 inline-block break-all text-sm font-medium text-brand hover:underline"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>
                  <CopyButton value={settings.email} label="Copy email address" surface="light" />
                </li>

                <li className="py-5">
                  <div className="flex items-start gap-3.5">
                    <MessageCircle className="mt-0.5 size-5 shrink-0 text-whatsapp" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold text-ink">WhatsApp</p>
                      <ul className="mt-2 space-y-2">
                        {settings.whatsappNumbers.map((w) => (
                          <li
                            key={`${w.label}-${w.number}`}
                            className="flex items-center justify-between gap-3"
                          >
                            <a
                              href={whatsappLink(undefined, w.number, settings.shortName)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums text-brand hover:underline"
                            >
                              <span>{w.display}</span>
                              <span className="text-xs font-normal text-muted-foreground">
                                ({w.label})
                              </span>
                              <ArrowRight className="size-3.5 shrink-0" aria-hidden />
                            </a>
                            <CopyButton
                              value={w.display}
                              label={`Copy ${w.label.toLowerCase()} ${w.display}`}
                              surface="light"
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </li>

                {hours && (
                  <li className="flex items-start gap-3.5 py-5">
                    <Clock className="mt-0.5 size-5 shrink-0 text-brand-steel" aria-hidden />
                    <div>
                      <p className="font-display text-sm font-bold text-ink">{hours.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{hours.text}</p>
                    </div>
                  </li>
                )}
              </ul>

              <div className="mt-8 rounded-sm border border-border bg-surface-sunken p-6">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-brand-steel">
                  Structured Quotes
                </p>
                <p className="mt-1.5 font-display text-base font-bold text-ink">
                  Need itemised product pricing?
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Specify product line, dimensions, quantity, delivery destination and urgency in our
                  Quotation Desk.
                </p>
                <Link
                  to="/quote"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                >
                  <span>Go to Quotation Desk</span>
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
            </div>

            {/* General Enquiry Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                noValidate
                aria-busy={loading}
                aria-describedby={feedback.status !== "idle" ? feedbackId : undefined}
                className="rounded-sm border border-border bg-surface-sunken p-6 sm:p-9 lg:p-11"
              >
                <div className="mb-7 border-b border-border pb-4">
                  <h3 className="font-display text-xl font-extrabold tracking-tight text-ink">
                    Send a direct message
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Share your questions, delivery address, or material requirements below.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="contact-name" className="text-sm font-semibold text-ink">
                      Full name
                    </Label>
                    <Input
                      id="contact-name"
                      required
                      disabled={loading}
                      autoComplete="name"
                      maxLength={100}
                      value={form.name}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value });
                        if (feedback.status !== "idle") setFeedback({ status: "idle" });
                      }}
                      placeholder="John Doe"
                      className="h-12 rounded-sm bg-surface text-base"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="contact-phone" className="text-sm font-semibold text-ink">
                      Phone <span className="font-normal text-muted-foreground">(optional)</span>
                    </Label>
                    <Input
                      id="contact-phone"
                      type="tel"
                      disabled={loading}
                      autoComplete="tel"
                      maxLength={30}
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+234 800 000 0000"
                      className="h-12 rounded-sm bg-surface text-base tabular-nums"
                    />
                  </div>
                </div>

                <div className="mt-5 grid gap-2 sm:mt-6">
                  <Label htmlFor="contact-email" className="text-sm font-semibold text-ink">
                    Email
                  </Label>
                  <Input
                    id="contact-email"
                    type="email"
                    required
                    disabled={loading}
                    autoComplete="email"
                    maxLength={255}
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      if (feedback.status !== "idle") setFeedback({ status: "idle" });
                    }}
                    placeholder="you@company.com"
                    className="h-12 rounded-sm bg-surface text-base"
                  />
                </div>

                <div className="mt-5 grid gap-2 sm:mt-6">
                  <Label htmlFor="contact-message" className="text-sm font-semibold text-ink">
                    Message
                  </Label>
                  <Textarea
                    ref={messageRef}
                    id="contact-message"
                    required
                    disabled={loading}
                    maxLength={2000}
                    rows={6}
                    value={form.message}
                    onChange={(e) => {
                      setForm({ ...form, message: e.target.value });
                      if (feedback.status !== "idle") setFeedback({ status: "idle" });
                    }}
                    placeholder="Tell us how we can assist your project…"
                    className="rounded-sm bg-surface text-base"
                  />
                </div>

                <AnimatePresence mode="wait">
                  {feedback.status === "error" && (
                    <motion.div
                      key="error"
                      id={feedbackId}
                      role="alert"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="mt-5 flex items-start gap-2.5 rounded-sm border border-danger-border bg-danger-surface px-4 py-3 text-sm font-medium text-danger-foreground"
                    >
                      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                      <span>{feedback.message}</span>
                    </motion.div>
                  )}

                  {feedback.status === "success" && (
                    <motion.div
                      key="success"
                      id={feedbackId}
                      role="status"
                      aria-live="polite"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="mt-5 flex items-start gap-2.5 rounded-sm border border-success-border bg-success-surface px-4 py-3 text-sm font-medium text-success-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
                      <span>{feedback.message}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatedButton
                  type="submit"
                  variant="brand"
                  size="xl"
                  loading={loading}
                  className="mt-6 w-full rounded-sm"
                >
                  <span>{loading ? "Sending…" : "Send Message"}</span>
                  {!loading && <Send className="size-4" aria-hidden />}
                </AnimatedButton>
              </form>
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
