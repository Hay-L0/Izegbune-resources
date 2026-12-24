import { useEffect, useId, useState } from "react";
import { toast } from "sonner";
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
import { siteConfig, whatsappLink } from "@/lib/site-config";
import { submitContact } from "@/lib/contact.functions";
import { claims, resolveClaim } from "@/lib/company-claims";
import { Reveal } from "@/components/site/Reveal";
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

export function ContactSection() {
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<SubmitFeedback>({ status: "idle" });
  const feedbackId = useId();

  useEffect(() => {
    function onInquiry(e: Event) {
      const detail = (e as CustomEvent<string>).detail;
      setForm((f) => ({
        ...f,
        message: `Hello, I'd like to request a quote for: ${detail}.`,
      }));
      setFeedback({ status: "idle" });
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
      aria-labelledby="contact-heading"
      className="izems-public border-t border-border bg-surface py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="text-xs font-medium tracking-wide text-brand-steel sm:text-[13px]">
            Contact
          </p>
          <h2
            id="contact-heading"
            className="mt-3 max-w-3xl text-balance font-display text-[clamp(1.9rem,3.4vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink"
          >
            Request a quote or send us a message.
          </h2>
          <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            Tell us what you need and our team will get back to you with pricing and availability.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Contact directory */}
          <Reveal className="lg:col-span-5">
            <ul className="border-t border-border">
              <InfoRow icon={MapPin} title="Visit us" lines={[siteConfig.address]} />
              <InfoRow
                icon={Phone}
                title="Call us"
                lines={[siteConfig.phone]}
                href={siteConfig.phoneHref}
                tabular
              />
              <InfoRow
                icon={Mail}
                title="Email us"
                lines={[siteConfig.email]}
                href={`mailto:${siteConfig.email}`}
              />
              <InfoRow
                icon={MessageCircle}
                title="WhatsApp"
                lines={[siteConfig.phone]}
                href={whatsappLink()}
                external
                tabular
              />
              {hours && <InfoRow icon={Clock} title={hours.title} lines={[hours.text]} />}
            </ul>
          </Reveal>

          {/* Quote & enquiry form (preserves submitContact contract & izems:inquiry listener) */}
          <Reveal delay={60} className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-busy={loading}
              aria-describedby={feedback.status !== "idle" ? feedbackId : undefined}
              className="rounded-md border border-border bg-surface-sunken p-6 sm:p-9"
            >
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
                    className="h-12 bg-surface text-base"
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
                    className="h-12 bg-surface text-base tabular-nums"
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
                  className="h-12 bg-surface text-base"
                />
              </div>

              <div className="mt-5 grid gap-2 sm:mt-6">
                <Label htmlFor="message" className="text-sm font-semibold text-ink">
                  Message
                </Label>
                <Textarea
                  id="message"
                  required
                  disabled={loading}
                  maxLength={2000}
                  rows={5}
                  value={form.message}
                  onChange={(e) => {
                    setForm({ ...form, message: e.target.value });
                    if (feedback.status !== "idle") setFeedback({ status: "idle" });
                  }}
                  placeholder="Tell us which products and quantities you need…"
                  className="bg-surface text-base"
                />
              </div>

              {feedback.status === "error" && (
                <div
                  id={feedbackId}
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-md border border-danger-border bg-danger-surface px-4 py-3 text-sm font-medium text-danger-foreground"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>{feedback.message}</span>
                </div>
              )}

              {feedback.status === "success" && (
                <div
                  id={feedbackId}
                  role="status"
                  aria-live="polite"
                  className="mt-5 flex items-start gap-2.5 rounded-md border border-success-border bg-success-surface px-4 py-3 text-sm font-medium text-success-foreground"
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>{feedback.message}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="brand"
                size="xl"
                loading={loading}
                className="mt-6 w-full"
              >
                {loading ? "Sending…" : "Send Message"}
                {!loading && <Send className="size-4" aria-hidden />}
              </Button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function InfoRow({
  icon: Icon,
  title,
  lines,
  href,
  external,
  tabular,
}: {
  icon: typeof MapPin;
  title: string;
  lines: string[];
  href?: string;
  external?: boolean;
  tabular?: boolean;
}) {
  const content = (
    <div className="flex items-start gap-4 border-b border-border py-5 sm:gap-5 sm:py-6">
      <Icon className="mt-0.5 size-5 shrink-0 text-brand-steel" strokeWidth={1.75} aria-hidden />
      <div className="min-w-0">
        <p className="font-display text-sm font-bold text-ink sm:text-base">{title}</p>
        {lines.map((line) => (
          <p
            key={line}
            className={
              "mt-1 break-words text-sm text-muted-foreground sm:text-base " +
              (tabular ? "tabular-nums" : "")
            }
          >
            {line}
          </p>
        ))}
      </div>
    </div>
  );
  return (
    <li>
      {href ? (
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
