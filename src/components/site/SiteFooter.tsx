import { useId, useState } from "react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import logo from "@/assets/izems-logo.png";
import { claims, resolveClaim } from "@/lib/company-claims";
import { footerProductLinks, navLinks, siteConfig, whatsappLink } from "@/lib/site-config";
import { subscribeNewsletter } from "@/lib/contact.functions";
import { SiteNavLink } from "@/components/site/SiteNavLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const linkClass =
  "inline-flex min-h-8 items-center rounded-sm text-white/75 transition-colors duration-[var(--duration-fast)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

const companyLinks = navLinks.filter((item) => item.to !== "/products");

type SubscribeState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

export function SiteFooter() {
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
    <footer className="izems-public border-t-2 border-brand-steel bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-14 sm:px-6 lg:px-8 lg:pt-16">
        {/* Top row: Brand introduction + Newsletter */}
        <div className="grid gap-10 border-b border-white/12 pb-12 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-5">
            <Link
              to="/"
              aria-label={`${siteConfig.name} home`}
              className="inline-flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
            >
              <img
                src={logo}
                alt=""
                width={48}
                height={48}
                className="size-12 shrink-0 rounded-sm bg-white object-contain p-0.5"
              />
              <span>
                <span className="block font-display text-lg font-extrabold leading-tight tracking-tight text-white">
                  IZEMS
                </span>
                <span className="block text-xs font-medium text-white/75">
                  Global Resources Ltd
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
              {siteConfig.description ||
                "Steel products and building materials supplied for construction, fabrication and industrial projects."}
            </p>
          </div>

          {/* Newsletter subscription (preserves subscribeNewsletter server function contract) */}
          <div className="lg:col-span-6 lg:col-start-7">
            <form onSubmit={handleSubscribe} noValidate className="max-w-lg lg:ml-auto">
              <label
                htmlFor={inputId}
                className="block font-display text-sm font-bold text-white"
              >
                Subscribe to our newsletter
              </label>
              <p className="mt-1 text-xs leading-relaxed text-white/70">
                Receive product updates and supply announcements from IZEMS.
              </p>

              <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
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
                    "h-11 flex-1 border-white/25 bg-white/8 text-white placeholder:text-white/55 hover:border-white/40 focus-visible:border-brand-sky focus-visible:ring-brand-sky/35",
                    feedback.status === "error" && "border-destructive",
                  )}
                />
                <Button
                  type="submit"
                  variant="brand"
                  loading={loading}
                  className="h-11 shrink-0 px-6 focus-visible:ring-brand-sky focus-visible:ring-offset-ink"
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

        {/* Main navigation & contact columns */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Company */}
          <nav aria-label="Footer company" className="lg:col-span-2">
            <h3 className="font-display text-sm font-bold tracking-tight text-white">
              Company
            </h3>
            <ul className="mt-4 space-y-1.5 text-sm">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <SiteNavLink item={link} className={linkClass} />
                </li>
              ))}
            </ul>
          </nav>

          {/* Products */}
          <nav aria-label="Footer products" className="lg:col-span-3">
            <h3 className="font-display text-sm font-bold tracking-tight text-white">
              Products
            </h3>
            <ul className="mt-4 space-y-1.5 text-sm">
              {footerProductLinks.map((product) => (
                <li key={product.label}>
                  <Link to="/products" search={{ q: product.q }} className={linkClass}>
                    {product.label}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  to="/products"
                  className={cn(linkClass, "gap-1.5 font-semibold text-white")}
                >
                  <span>View all products</span>
                  <ArrowRight className="size-3.5 shrink-0" aria-hidden />
                </Link>
              </li>
            </ul>
          </nav>

          {/* Contact details */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-sm font-bold tracking-tight text-white">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-sky" aria-hidden />
                <span className="leading-relaxed">{siteConfig.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-brand-sky" aria-hidden />
                <a
                  href={siteConfig.phoneHref}
                  className={cn(linkClass, "min-h-0 tabular-nums")}
                >
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-brand-sky" aria-hidden />
                <a
                  href={`mailto:${siteConfig.email}`}
                  className={cn(linkClass, "min-h-0 break-all")}
                >
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="size-4 shrink-0 text-brand-sky" aria-hidden />
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(linkClass, "min-h-0")}
                >
                  Chat on WhatsApp
                </a>
              </li>
              {hours && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 size-4 shrink-0 text-brand-sky" aria-hidden />
                  <span>{hours.text}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Final conversion action */}
          <div className="flex flex-col justify-between rounded-lg border border-white/12 bg-white/[0.04] p-5 lg:col-span-3">
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                Need a project quote?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-white/75">
                Share your product list and quantities and our team will respond with pricing and
                availability.
              </p>
            </div>
            <Button
              asChild
              variant="brand"
              size="lg"
              className="mt-5 w-full focus-visible:ring-brand-sky focus-visible:ring-offset-ink"
            >
              <Link to="/" hash="contact">
                Request a Quote
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>

        {/* Bottom legal bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/12 pt-6 text-center text-xs text-white/65 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
          >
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
              to="/"
              hash="contact"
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
