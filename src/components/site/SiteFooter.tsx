import { useState } from "react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone, Send, MessageCircle } from "lucide-react";
import logo from "@/assets/izems-logo.png";
import { footerProductLinks, navLinks, siteConfig, whatsappLink } from "@/lib/site-config";
import { subscribeNewsletter } from "@/lib/contact.functions";
import { SiteNavLink } from "@/components/site/SiteNavLink";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const linkClass =
  "text-white/70 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel rounded-sm";

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await subscribeNewsletter({ data: { email: email.trim() } });
      toast.success("Subscribed! Thanks for joining our newsletter.");
      setEmail("");
    } catch {
      toast.error("Subscription failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <footer className="izems-public bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand + newsletter */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              className="inline-flex items-center gap-3"
              aria-label={`${siteConfig.name} home`}
            >
              <img
                src={logo}
                alt=""
                width={56}
                height={56}
                className="size-14 rounded-md bg-white object-contain p-0.5"
              />
              <span className="font-display text-lg font-extrabold leading-tight">
                IZEMS
                <span className="block text-sm font-medium text-white/70">
                  Global Resources Ltd
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
              {siteConfig.description}
            </p>

            <form onSubmit={handleSubscribe} className="mt-8 max-w-sm">
              <label
                htmlFor="footer-newsletter"
                className="mb-2 block text-sm font-semibold text-white"
              >
                Subscribe to our newsletter
              </label>
              <div className="flex gap-2">
                <Input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  className="h-11 border-white/25 bg-white/5 text-white placeholder:text-white/50"
                />
                <Button
                  type="submit"
                  disabled={loading}
                  className="h-11 shrink-0 bg-steel px-4 hover:bg-white hover:text-ink"
                  aria-label="Subscribe"
                >
                  <Send className="size-4" />
                </Button>
              </div>
            </form>
          </div>

          {/* Company */}
          <nav aria-label="Footer company" className="lg:col-span-2 lg:col-start-6">
            <h3 className="font-display text-base font-bold">Company</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <SiteNavLink item={link} className={linkClass} />
                </li>
              ))}
            </ul>
          </nav>

          {/* Products */}
          <nav aria-label="Footer products" className="lg:col-span-2">
            <h3 className="font-display text-base font-bold">Our Products</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {footerProductLinks.map((p) => (
                <li key={p.label}>
                  <Link to="/products" search={{ q: p.q }} className={linkClass}>
                    {p.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/products" className={`${linkClass} font-semibold text-white`}>
                  View all products
                </Link>
              </li>
            </ul>
          </nav>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-base font-bold">Get in Touch</h3>
            <ul className="mt-5 space-y-4 text-sm text-white/70">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-alloy" aria-hidden />
                <span>{siteConfig.address}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-alloy" aria-hidden />
                <a href={siteConfig.phoneHref} className="hover:text-white">
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-alloy" aria-hidden />
                <a href={`mailto:${siteConfig.email}`} className="break-all hover:text-white">
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-alloy" aria-hidden />
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Chat on WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-center text-xs text-white/60 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
          >
            <Link to="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-white">
              Terms &amp; Conditions
            </Link>
            <Link to="/" hash="contact" className="transition-colors hover:text-white">
              Contact
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
