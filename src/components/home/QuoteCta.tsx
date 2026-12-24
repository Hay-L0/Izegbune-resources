import { Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { siteConfig, whatsappLink } from "@/lib/site-config";
import { Button } from "@/components/ui/button";

export function QuoteCta() {
  return (
    <section
      id="quote"
      aria-labelledby="quote-heading"
      className="izems-public bg-brand py-16 text-white sm:py-20"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-16 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-brand-sky sm:text-[13px]">
            Quotations &amp; enquiries
          </p>
          <h2
            id="quote-heading"
            className="mt-2.5 text-balance font-display text-[clamp(1.85rem,3.2vw,2.85rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-white"
          >
            Tell us what your project needs.
          </h2>
          <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-white/82 sm:text-lg">
            Send us the products and quantities you are looking for and our team will reply with
            pricing and availability.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0 lg:flex-col xl:flex-row">
          <Button
            asChild
            size="xl"
            className="whitespace-nowrap bg-white px-7 text-ink hover:bg-ink hover:text-white focus-visible:ring-white focus-visible:ring-offset-brand"
          >
            <Link to="/" hash="contact">
              Request a Quote
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="xl"
            className="whitespace-nowrap border-white/45 bg-transparent px-6 tabular-nums text-white hover:border-white hover:bg-white hover:text-ink focus-visible:ring-white focus-visible:ring-offset-brand"
          >
            <a href={siteConfig.phoneHref}>
              <Phone className="size-4" aria-hidden />
              {siteConfig.phone}
            </a>
          </Button>
          <Button
            asChild
            variant="outline"
            size="xl"
            className="whitespace-nowrap border-white/45 bg-transparent px-6 text-white hover:border-white hover:bg-white hover:text-ink focus-visible:ring-white focus-visible:ring-offset-brand"
          >
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" aria-hidden />
              WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
