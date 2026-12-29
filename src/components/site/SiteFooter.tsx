import { useId, useState } from "react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import logo from "@/assets/izems-logo.png";
import { claims, resolveClaim } from "@/lib/company-claims";
import { footerProductLinks, navLinks, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { subscribeNewsletter } from "@/lib/contact.functions";
import { SiteNavLink } from "@/components/site/SiteNavLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const linkClass =
  "inline-flex min-h-9 items-center rounded-sm text-white/75 transition-colors duration-[var(--duration-fast)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

const companyLinks = navLinks.filter((item) => item.to !== "/products");

type SubscribeState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

/**
 * Corporate Footer (`<footer>`):
 * Deep corporate navy gradient (`footer-gradient bg-ink`) capped cleanly from the
 * white Contact Desk via `border-t-2 border-brand-steel`.
 * - Tier 1: Executive corporate brand presentation + direct channels paired with the
 *   framed newsletter subscription desk (`subscribeNewsletter` preserved).
 * - Tier 2: Purposeful responsive directory — clean 4-column desktop composition and
 *   paired 2-column navigation + touch-ready direct actions on mobile (`<lg`).
 * - Tier 3: Legal links & dynamic copyright baseline.
 */
export function SiteFooter() {
  const settings = useSiteSettings();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<SubscribeState>({ status: "idle" });
  const inputId = useId();
  const feedbackId = useId();
  const hours = resolveClaim(claims.workingHours);

  async function handleSubscribe(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = email.trim();

    if (!cleaned) {
      setFeedback({ status: "error", message: "Please enter your email address." });
      return;
    }
    if (!EMAIL_PATTERN.test(cleaned)) {
      setFeedback({ status: "error", message: "Please enter a valid email address." });
      return;
    }

    setLoading(true);
    setFeedback({ status: "idle" });

    try {
      await subscribeNewsletter({ data: { email: cleaned } });
      setEmail("");
      setFeedback({
        status: "success",
        message: "Subscribed. Thank you for joining our mailing list.",
      });
      toast.success("Subscribed! Thanks for joining our newsletter.");
    } catch {
      setFeedback({
        status: "error",
        message: "We couldn't complete your subscription. Please try again.",
      });
      toast.error("Subscription failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <footer className="izems-public footer-gradient border-t-2 border-brand-steel bg-ink text-white">
      <div className="mx-auto max-w-[1440px] px-4 pb-8 pt-14 sm:px-6 lg:px-10 lg:pt-16 2xl:max-w-[1520px] 2xl:px-12">
        {/* Tier 1: Executive Identity Presentation + Newsletter Subscription Desk */}
        <div className="grid grid-cols-1 gap-10 border-b border-white/15 pb-12 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-6">
            <Link
              to="/"
              aria-label={`${settings.name} home`}
              className="inline-flex items-center gap-3.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              <img
                src={logo}
                alt=""
                width={52}
                height={52}
                className="size-13 shrink-0 rounded-sm bg-white object-contain p-1 shadow-xs"
              />
              <span>
                <span className="block font-display text-xl font-extrabold leading-tight tracking-tight text-white">
                  {settings.shortName}
                </span>
                <span className="block text-xs font-medium text-brand-sky">
                  {settings.name}
                </span>
                {settings.tagline && (
                  <span className="block text-[11px] font-normal text-white/65">
                    {settings.tagline}
                  </span>
                )}
              </span>
            </Link>

            <p className="mt-5 max-w-[48ch] text-base leading-relaxed text-white/80">
              {settings.description ||
                "Steel pipes, structural beams, sheets and industrial building materials supplied for construction and fabrication projects."}
            </p>

            {/* Immediate direct contact strip */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/75 sm:text-sm">
              {settings.phones.map((p) => (
                <a
                  key={`${p.label}-${p.href}`}
                  href={p.href}
                  className="inline-flex min-h-9 items-center gap-2 font-medium tabular-nums text-white hover:text-brand-sky"
                >
                  <Phone className="size-3.5 text-brand-sky" aria-hidden />
                  <span>{p.display}</span>
                </a>
              ))}
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex min-h-9 items-center gap-2 break-all text-white/85 hover:text-brand-sky"
              >
                <Mail className="size-3.5 text-brand-sky" aria-hidden />
                <span>{settings.email}</span>
              </a>
            </div>
          </div>

          {/* Right: Framed Newsletter Desk */}
          <div className="rounded-sm border border-white/18 bg-white/[0.05] p-5 sm:p-7 lg:col-span-6">
            <form onSubmit={handleSubscribe} noValidate>
              <label
                htmlFor={inputId}
                className="block font-display text-base font-bold text-white"
              >
                Subscribe to stock &amp; product updates
              </label>
              <p className="mt-1 text-xs leading-relaxed text-white/72 sm:text-sm">
                Receive supply announcements and catalogue notices directly from {settings.shortName}.
              </p>

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <Input
                  id={inputId}
                  type="email"
                  autoComplete="email"
                  value={email}
                  disabled={loading}
                  aria-invalid={feedback.status === "error" || undefined}
                  aria-describedby={feedback.status !== "idle" ? feedbackId : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (feedback.status !== "idle") setFeedback({ status: "idle" });
                  }}
                  placeholder="Enter your email address"
                  className={cn(
                    "h-11 flex-1 rounded-sm border-white/25 bg-brand-navy-darkest/65 text-white placeholder:text-white/55 hover:border-white/45 focus-visible:border-brand-sky focus-visible:ring-brand-sky/35",
                    feedback.status === "error" && "border-destructive",
                  )}
                />
                <Button
                  type="submit"
                  variant="brand"
                  loading={loading}
                  className="h-11 shrink-0 rounded-sm px-6 focus-visible:ring-brand-sky focus-visible:ring-offset-ink"
                >
                  {loading ? "Subscribing…" : "Subscribe"}
                </Button>
              </div>

              {feedback.status === "error" && (
                <p
                  id={feedbackId}
                  role="alert"
                  className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-red-200"
                >
                  <AlertCircle className="size-3.5 shrink-0" aria-hidden />
                  <span>{feedback.message}</span>
                </p>
              )}

              {feedback.status === "success" && (
                <p
                  id={feedbackId}
                  role="status"
                  aria-live="polite"
                  className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-emerald-200"
                >
                  <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
                  <span>{feedback.message}</span>
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Tier 2: Reorganised Directory & Direct Quotation Conclusion */}
        <div className="grid grid-cols-1 gap-10 py-12 lg:grid-cols-12 lg:gap-8">
          {/* Paired 2-column Navigation on Mobile (<lg), independent spans on Desktop (lg+) */}
          <div className="grid grid-cols-2 gap-8 lg:col-span-5 lg:grid-cols-5">
            <nav aria-label="Footer company" className="lg:col-span-2">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-brand-sky">
                Navigation
              </h3>
              <ul className="mt-4 space-y-1 text-sm">
                {companyLinks.map((link) => (
                  <li key={link.label}>
                    <SiteNavLink item={link} className={linkClass} />
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Footer products" className="lg:col-span-3">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-brand-sky">
                Product Ranges
              </h3>
              <ul className="mt-4 space-y-1 text-sm">
                {footerProductLinks.map((product) => (
                  <li key={product.label}>
                    <Link to="/products" search={{ q: product.q }} className={linkClass}>
                      {product.label}
                    </Link>
                  </li>
                ))}
                <li className="pt-1.5">
                  <Link
                    to="/products"
                    className={cn(linkClass, "gap-1.5 font-semibold text-white")}
                  >
                    <span>All products</span>
                    <ArrowRight className="size-3.5 shrink-0" aria-hidden />
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {/* Office & Contact Directory */}
          <div className="border-t border-white/12 pt-8 lg:col-span-4 lg:border-t-0 lg:pt-0">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-brand-sky">
              Office &amp; Trade Desk
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/78">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-sky" aria-hidden />
                <span className="leading-relaxed">{settings.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand-sky" aria-hidden />
                <div className="space-y-1">
                  {settings.phones.map((p) => (
                    <div key={`${p.label}-${p.href}`}>
                      <a
                        href={p.href}
                        className={cn(linkClass, "min-h-0 tabular-nums")}
                      >
                        <span>{p.display}</span>
                        <span className="ml-1.5 text-xs text-white/60">({p.label})</span>
                      </a>
                    </div>
                  ))}
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-brand-sky" aria-hidden />
                <a
                  href={`mailto:${settings.email}`}
                  className={cn(linkClass, "min-h-0 break-all")}
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-whatsapp" aria-hidden />
                <div className="space-y-1">
                  {settings.whatsappNumbers.map((w) => (
                    <div key={`${w.label}-${w.number}`}>
                      <a
                        href={whatsappLink(undefined, w.number, settings.shortName)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(linkClass, "min-h-0 font-medium tabular-nums text-white")}
                      >
                        <span>{w.display}</span>
                        <span className="ml-1.5 text-xs font-normal text-white/60">
                          ({w.label})
                        </span>
                      </a>
                    </div>
                  ))}
                </div>
              </li>
              {hours && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 size-4 shrink-0 text-brand-sky" aria-hidden />
                  <span>{hours.text}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Dedicated Quotation & Catalogue Panel */}
          <div className="flex flex-col justify-between rounded-sm border border-white/18 bg-brand-navy-darkest/75 p-5 sm:p-6 lg:col-span-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-sky">
                Project quotations
              </p>
              <h3 className="mt-1.5 font-display text-base font-bold text-white">
                Send your material schedule
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/75">
                Share product types, sizes and quantities with {settings.founder.name} and our
                commercial team for current pricing.
              </p>
            </div>
            <div className="mt-5 flex flex-col gap-2.5">
              <Button
                asChild
                variant="brand"
                size="lg"
                className="h-11 w-full rounded-sm focus-visible:ring-brand-sky focus-visible:ring-offset-ink"
              >
                <Link to="/quote">
                  <span>Request a Quote</span>
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
              <Link
                to="/products"
                className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-sm border border-white/25 bg-white/[0.05] px-4 text-xs font-semibold text-white transition-colors hover:border-white hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
              >
                <span>Browse catalogue</span>
                <ArrowUpRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>

        {/* Tier 3: Legal & Copyright Baseline */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/12 pt-6 text-center text-xs text-white/65 sm:flex-row sm:text-left">
          <p>
            © {new Date().getUTCFullYear()} {settings.name}. All rights reserved.
          </p>
          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-sky">
              Legal
            </span>
            <Link
              to="/privacy"
              className="rounded-sm py-1 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms"
              className="rounded-sm py-1 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              to="/cookies"
              className="rounded-sm py-1 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              Cookie Policy
            </Link>
            <Link
              to="/contact"
              className="rounded-sm py-1 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
