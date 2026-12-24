import { Link } from "@tanstack/react-router";
import { MessageCircle, Phone } from "lucide-react";
import { siteConfig, whatsappLink } from "@/lib/site-config";

export function QuoteCta() {
  return (
    <section
      id="quote"
      aria-labelledby="quote-heading"
      className="izems-public bg-brand py-16 text-white sm:py-20"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-16 lg:px-8">
        <div className="max-w-2xl">
          <h2
            id="quote-heading"
            className="text-balance font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl"
          >
            Tell us what your project needs.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/80 sm:text-lg">
            Send us the products and quantities you are looking for and our team will reply with
            pricing and availability.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
          <Link
            to="/"
            hash="contact"
            className="inline-flex h-12 items-center justify-center rounded-md bg-white px-7 text-base font-semibold text-ink transition-colors hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand"
          >
            Request a Quote
          </Link>
          <a
            href={siteConfig.phoneHref}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/60 px-6 text-base font-semibold text-white transition-colors hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand"
          >
            <Phone className="size-4" aria-hidden /> {siteConfig.phone}
          </a>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/60 px-6 text-base font-semibold text-white transition-colors hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand"
          >
            <MessageCircle className="size-4" aria-hidden /> WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
