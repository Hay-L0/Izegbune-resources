import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { createScope, createTimeline, svg } from "animejs";
import heroDetailSquare from "@/assets/images/hero_steel_detail_square_1798203667054.jpg";
import { homeProductCategories } from "@/lib/home-media";
import { formatShortLocation, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { submitContact } from "@/lib/contact.functions";
import { claims, resolveClaim } from "@/lib/company-claims";
import { ChromaticBeamEmblem } from "@/components/home/IndustrialGeometry";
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

  function handleQuickFill(label: string) {
    setForm((f) => ({
      ...f,
      message: `Hello, I'd like to request a quote for: ${label}.`,
    }));
    setPrefillTopic(label);
    setFeedback({ status: "idle" });
    setTimeout(() => messageRef.current?.focus({ preventScroll: false }), 120);
  }

  const hours = resolveClaim(claims.workingHours);

  return (
    <section
      id="contact"
      ref={sectionRef}
      aria-labelledby="contact-heading"
      className="izems-public bg-surface"
    >
      {/* Merged Top Conversion Band — single dedicated hub for Explore Products, Request a Quote, WhatsApp & Quick Pre-Fill */}
      <div
        id="quote"
        className="izems-chromatic-cta izems-chromatic-bars relative isolate overflow-hidden bg-brand-navy-darkest py-14 text-white sm:py-18 lg:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[46%] overflow-hidden opacity-[0.16] mix-blend-luminosity lg:block"
        >
          <img
            src={heroDetailSquare}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="size-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-navy via-brand-navy/65 to-transparent" />
        </div>

        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
          <div className="relative flex flex-col justify-between gap-4 border-b border-white/18 pb-6 sm:flex-row sm:items-end">
            <div className="flex items-center gap-3.5">
              <ChromaticBeamEmblem className="h-8 w-auto text-brand-sky" />
              <div>
                <p className="text-xs font-semibold tracking-[0.04em] text-brand-sky sm:text-[13px]">
                  Quotations &amp; contact desk
                </p>
                <p className="mt-0.5 text-xs text-white/75 sm:text-sm">
                  Explore products, request an itemised quote, chat on WhatsApp, or message us below.
                </p>
              </div>
            </div>
            <svg
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
              className="hidden size-7 shrink-0 text-brand-sky/75 sm:block"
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
            <span
              data-contact="intro-rule"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-px left-0 h-[2px] w-28 origin-left bg-brand-sky sm:w-40"
            />
          </div>

          <div className="mt-9 grid grid-cols-1 gap-9 lg:mt-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7">
              <h2
                id="contact-heading"
                className="max-w-[18ch] text-balance font-display text-[clamp(2rem,3.5vw,3.1rem)] font-extrabold leading-[1.06] tracking-[-0.028em] text-white"
              >
                Tell us what your project needs.
              </h2>
              <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-white/82 sm:text-lg">
                Browse our catalogue, open the quotation desk, chat on WhatsApp, or reach our{" "}
                {formatShortLocation(settings.address)} office directly below.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button
                  asChild
                  size="xl"
                  className="whitespace-nowrap rounded-sm bg-white px-7 font-bold text-ink hover:bg-brand-sky focus-visible:ring-white focus-visible:ring-offset-brand-navy"
                >
                  <Link to="/products">
                    <span>Explore Products</span>
                    <ArrowUpRight className="size-4" aria-hidden />
                  </Link>
                </Button>

                <Button
                  asChild
                  size="xl"
                  className="whitespace-nowrap rounded-sm border border-brand-sky/45 bg-brand-cta px-7 font-semibold text-white shadow-sm hover:border-brand-sky hover:bg-brand-cta-hover focus-visible:ring-white focus-visible:ring-offset-brand-navy"
                >
                  <Link to="/quote">
                    <span>Request a Quote</span>
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </Button>

                <Button
                  asChild
                  size="xl"
                  className="whitespace-nowrap rounded-sm border border-whatsapp bg-whatsapp px-6 text-white shadow-sm hover:border-whatsapp-hover hover:bg-whatsapp-hover focus-visible:ring-white focus-visible:ring-offset-brand-navy"
                >
                  <a
                    href={whatsappLink(undefined, settings.whatsappNumber, settings.shortName)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="size-4" aria-hidden />
                    WhatsApp
                  </a>
                </Button>
              </div>
            </div>

            <div className="rounded-sm border border-white/18 bg-brand-navy-darkest/75 p-5 backdrop-blur-[2px] sm:p-6 lg:col-span-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-sky">
                Quick enquiry pre-fill
              </p>
              <p className="mt-1.5 text-sm text-white/75">
                Pick a steel division to pre-fill the enquiry form directly below.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {homeProductCategories.map((cat) => (
                  <button
                    key={cat.q}
                    type="button"
                    onClick={() => handleQuickFill(cat.label)}
                    className="group flex min-h-11 cursor-pointer items-center justify-between rounded-sm border border-white/20 bg-white/[0.06] px-4 py-2.5 text-left text-sm font-semibold text-white transition-[border-color,background-color] duration-[var(--duration-fast)] hover:border-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span className="truncate">{cat.label}</span>
                    <ArrowDownRight
                      className="ml-2 size-4 shrink-0 text-brand-sky transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-white"
                      aria-hidden
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Attached Contact Directory & Project Enquiry Form */}
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 sm:py-20 lg:px-10 lg:py-24 2xl:max-w-[1520px] 2xl:px-12">

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column: Heading + contact directory */}
          <div className="lg:col-span-5">
            <h3 className="text-balance font-display text-[clamp(1.6rem,2.6vw,2.25rem)] font-extrabold leading-[1.1] tracking-[-0.025em] text-ink">
              Direct office details
            </h3>
            <p className="mt-3 max-w-[44ch] text-base leading-[1.68] text-muted-foreground">
              Reach our team by phone, email or WhatsApp, or send your specifications using the form.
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
