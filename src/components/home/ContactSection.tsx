import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { createScope, createTimeline, svg } from "animejs";
import { whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { submitContact } from "@/lib/contact.functions";
import { claims, resolveClaim } from "@/lib/company-claims";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const initial = { name: "", email: "", phone: "", message: "" };

type SubmitFeedback =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

/**
 * Contact & Quotation Desk (`#contact`):
 * Crisp white canvas leading directly into `SiteFooter`.
 * - Section Introduction: Anime.js `svg.createDrawable` draws a clean enquiry
 *   mark alongside a calibrated divider rule.
 * - Preserves `submitContact` server function contract, `izems:inquiry` listener,
 *   validation, loading state, ARIA attributes, and toasts verbatim.
 */
export function ContactSection() {
  const settings = useSiteSettings();
  const sectionRef = useRef<HTMLElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [prefillTopic, setPrefillTopic] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<SubmitFeedback>({ status: "idle" });
  const feedbackId = useId();

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let played = false;
    const scope = createScope({ root });

    const observer = new IntersectionObserver(
      (entries) => {
        if (played || !entries.some((e) => e.isIntersecting)) return;
        played = true;
        observer.disconnect();

        scope.add(() => {
          const tl = createTimeline({ defaults: { ease: "outExpo", duration: 600 } });
          const drawables = svg.createDrawable('[data-contact="intro-icon"]');
          if (drawables.length > 0) {
            tl.add(drawables, { draw: ["0 0", "0 1"], duration: 680 }, 0);
          }
          tl.add(
            '[data-contact="intro-rule"]',
            { scaleX: [0, 1], duration: 560 },
            40,
          );
        });
      },
      { threshold: 0.16 },
    );

    observer.observe(root);

    return () => {
      observer.disconnect();
      scope.revert();
    };
  }, []);

  useEffect(() => {
    function onInquiry(e: Event) {
      const detail = (e as CustomEvent<string>).detail;
      setForm((f) => ({
        ...f,
        message: `Hello, I'd like to request a quote for: ${detail}.`,
      }));
      setPrefillTopic(detail);
      setFeedback({ status: "idle" });
      window.setTimeout(() => {
        messageRef.current?.focus({ preventScroll: true });
      }, 320);
    }
    window.addEventListener("izems:inquiry", onInquiry);
    return () => window.removeEventListener("izems:inquiry", onInquiry);
  }, []);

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
      setFeedback({ status: "error", message: "Please tell us what products you need." });
      return;
    }

    setLoading(true);
    setFeedback({ status: "idle" });

    try {
      await submitContact({ data: cleaned });
      const msg = "Thank you! Your message has been sent. We'll be in touch soon.";
      setFeedback({ status: "success", message: msg });
      toast.success(msg);
      setForm(initial);
      setPrefillTopic(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setFeedback({ status: "error", message: msg });
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  const hours = resolveClaim(claims.workingHours);

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="izems-public bg-surface py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
        {/* Signature Section Introduction */}
        <div className="relative mb-10 border-b border-border pb-6 sm:mb-12">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="flex items-center gap-3.5">
              <svg
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden="true"
                className="size-7 shrink-0 text-brand-steel"
              >
                <rect
                  data-contact="intro-icon"
                  x="4"
                  y="7"
                  width="24"
                  height="18"
                  rx="1.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  data-contact="intro-icon"
                  d="m5 8 11 9 11-9"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
              </svg>
              <div>
                <p className="text-xs font-semibold tracking-[0.04em] text-brand sm:text-[13px]">
                  Contact &amp; quotation desk
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Send specifications directly or reach our office by phone, email or WhatsApp.
                </p>
              </div>
            </div>
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              {settings.phones.map((p) => p.display).join(" · ")}
            </p>
          </div>
          <span
            data-contact="intro-rule"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-px left-0 h-[2px] w-28 origin-left bg-brand-cta sm:w-40"
          />
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column: Heading + contact directory */}
          <div className="lg:col-span-5">
            <h2
              id="contact-heading"
              className="text-balance font-display text-[clamp(1.95rem,3.4vw,3rem)] font-extrabold leading-[1.06] tracking-[-0.028em] text-ink"
            >
              Request a quote or send us a message.
            </h2>
            <p className="mt-4 max-w-[44ch] text-base leading-[1.68] text-muted-foreground sm:text-lg">
              Tell us what you need and our team will get back to you with pricing and availability.
            </p>

            <ul className="mt-10 border-t border-border">
              <InfoRow icon={MapPin} title="Visit us" lines={[settings.address]} />
              <InfoRow
                icon={Phone}
                title="Call us"
                links={settings.phones.map((p) => ({
                  label: p.label,
                  display: p.display,
                  href: p.href,
                }))}
                tabular
              />
              <InfoRow
                icon={Mail}
                title="Email us"
                lines={[settings.email]}
                href={`mailto:${settings.email}`}
              />
              <InfoRow
                icon={MessageCircle}
                iconClassName="text-whatsapp"
                title="WhatsApp"
                links={settings.whatsappNumbers.map((w) => ({
                  label: w.label,
                  display: w.display,
                  href: whatsappLink(undefined, w.number, settings.shortName),
                  external: true,
                }))}
                tabular
              />
              {hours && <InfoRow icon={Clock} title={hours.title} lines={[hours.text]} />}
            </ul>
          </div>

          {/* Right column: Enquiry & quote form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-busy={loading}
              aria-describedby={feedback.status !== "idle" ? feedbackId : undefined}
              className="rounded-sm border border-border bg-surface-sunken p-6 sm:p-9 lg:p-11"
            >
              <div className="mb-7 border-b border-border pb-4">
                <h3 className="font-display text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                  Project enquiry form
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Include product types, sizes and approximate quantities if you have them.
                </p>
                <AnimatePresence>
                  {prefillTopic && (
                    <motion.p
                      key={prefillTopic}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="mt-3 flex items-center justify-between gap-3 border-t border-border/70 pt-2.5 text-xs font-medium text-brand"
                    >
                      <span>Pre-filled for: {prefillTopic}</span>
                      <button
                        type="button"
                        onClick={() => setPrefillTopic(null)}
                        className="cursor-pointer font-semibold text-muted-foreground transition-colors hover:text-ink"
                      >
                        Dismiss
                      </button>
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="name" className="text-sm font-semibold text-ink">
                    Full name
                  </Label>
                  <Input
                    id="name"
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
                  <Label htmlFor="phone" className="text-sm font-semibold text-ink">
                    Phone <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="phone"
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
                <Label htmlFor="email" className="text-sm font-semibold text-ink">
                  Email
                </Label>
                <Input
                  id="email"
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
                  placeholder="you@example.com"
                  className="h-12 rounded-sm bg-surface text-base"
                />
              </div>

              <div className="mt-5 grid gap-2 sm:mt-6">
                <Label htmlFor="message" className="text-sm font-semibold text-ink">
                  Message
                </Label>
                <Textarea
                  ref={messageRef}
                  id="message"
                  required
                  disabled={loading}
                  maxLength={2000}
                  rows={6}
                  value={form.message}
                  onChange={(e) => {
                    setForm({ ...form, message: e.target.value });
                    if (feedback.status !== "idle") setFeedback({ status: "idle" });
                  }}
                  placeholder="Tell us which products and quantities you need…"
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

              <Button
                type="submit"
                variant="brand"
                size="xl"
                loading={loading}
                className="mt-6 w-full rounded-sm"
              >
                {loading ? "Sending…" : "Send Message"}
                {!loading && <Send className="size-4" aria-hidden />}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function InfoRow({
  icon: Icon,
  iconClassName,
  title,
  lines = [],
  links,
  href,
  external,
  tabular,
}: {
  icon: typeof MapPin;
  iconClassName?: string;
  title: string;
  lines?: string[];
  links?: { label: string; display: string; href: string; external?: boolean }[];
  href?: string;
  external?: boolean;
  tabular?: boolean;
}) {
  const content = (
    <div className="flex items-start gap-4 border-b border-border py-5 sm:gap-5 sm:py-6">
      <Icon
        className={`mt-0.5 size-5 shrink-0 ${iconClassName ?? "text-brand-steel"}`}
        strokeWidth={1.75}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="font-display text-sm font-bold text-ink sm:text-base">{title}</p>
        {links ? (
          <div className="mt-1.5 space-y-1.5">
            {links.map((item) => (
              <div key={item.href}>
                <a
                  href={item.href}
                  className={
                    "inline-flex items-baseline gap-2 rounded-sm text-sm font-semibold text-brand transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-base " +
                    (tabular ? "tabular-nums" : "")
                  }
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <span>{item.display}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    ({item.label})
                  </span>
                </a>
              </div>
            ))}
          </div>
        ) : (
          lines.map((line) => (
            <p
              key={line}
              className={
                "mt-1 break-words text-sm text-muted-foreground sm:text-base " +
                (tabular ? "tabular-nums" : "")
              }
            >
              {line}
            </p>
          ))
        )}
      </div>
    </div>
  );
  return (
    <li>
      {href && !links ? (
        <a
          href={href}
          className="block rounded-sm transition-colors hover:bg-surface-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {content}
        </a>
      ) : (
        content
      )}
    </li>
  );
}
