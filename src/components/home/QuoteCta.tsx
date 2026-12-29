import { Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowRight, ArrowUpRight, MessageCircle, Phone } from "lucide-react";
import { motion } from "motion/react";
import heroDetailSquare from "@/assets/images/hero_steel_detail_square_1798203667054.jpg";
import { homeProductCategories } from "@/lib/home-media";
import { formatShortLocation, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { ChromaticBeamEmblem } from "@/components/home/IndustrialGeometry";
import { Button } from "@/components/ui/button";

function quickFillInquiry(label: string) {
  window.dispatchEvent(new CustomEvent("izems:inquiry", { detail: label }));
  const el = document.getElementById("contact");
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

/**
 * Final Conversion Band (`#quote`):
 * Deep royal-navy-to-steel gradient surface (`izems-chromatic-cta izems-chromatic-bars bg-brand-navy-darkest`)
 * concluding the showcase journey before the white Contact Desk (`#contact`).
 * - Section Introduction: Subtle Motion reveal + stepped beam emblem inviting visitors
 *   into concrete next steps.
 * - Composition: Asymmetric 7 / 5 layout balancing clear product/quote/contact pathways
 *   with a structured category quick-fill matrix connected to `#contact`.
 */
export function QuoteCta() {
  const settings = useSiteSettings();
  return (
    <section
      id="quote"
      aria-labelledby="quote-heading"
      className="izems-public izems-chromatic-cta izems-chromatic-bars relative isolate overflow-hidden bg-brand-navy-darkest py-16 text-white sm:py-20 lg:py-24"
    >
      {/* Subtle monochrome steel texture layered quietly into the gradient edge */}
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
        {/* Signature Section Introduction */}
        <motion.div
          initial={{ y: 8 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-4 border-b border-white/18 pb-6 sm:flex-row sm:items-end"
        >
          <div className="flex items-center gap-4">
            <ChromaticBeamEmblem className="h-8 w-auto text-brand-sky" />
            <div>
              <p className="text-xs font-semibold tracking-[0.04em] text-brand-sky sm:text-[13px]">
                Next steps · Quotations &amp; product discovery
              </p>
              <p className="mt-0.5 text-xs text-white/75 sm:text-sm">
                Explore current stock online, call our trade desk, or start a quote below.
              </p>
            </div>
          </div>

          <Link
            to="/products"
            className="group inline-flex items-center gap-1.5 self-start text-xs font-semibold text-brand-sky transition-colors hover:text-white sm:self-auto sm:text-sm"
          >
            <span>Browse full catalogue</span>
            <ArrowUpRight
              className="size-4 transition-transform duration-[var(--duration-fast)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </motion.div>

        {/* Main Asymmetric 7 / 5 Conversion Layout */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-12 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left 7 cols: Headline + Direct Pathways */}
          <div className="lg:col-span-7">
            <h2
              id="quote-heading"
              className="max-w-[18ch] text-balance font-display text-[clamp(2rem,3.5vw,3.1rem)] font-extrabold leading-[1.06] tracking-[-0.028em] text-white"
            >
              Tell us what your project needs.
            </h2>
            <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-white/82 sm:text-lg">
              Move directly from reviewing our product lines to requesting line-item pricing,
              speaking with our office in {formatShortLocation(settings.address)}, or messaging us on WhatsApp.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
                <Link to="/" hash="contact" activeOptions={{ exact: true, includeHash: true }}>
                  <span>Request a Quote</span>
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="xl"
                className="whitespace-nowrap rounded-sm border-white/40 bg-white/[0.06] px-6 tabular-nums text-white hover:border-white hover:bg-white hover:text-ink focus-visible:ring-white focus-visible:ring-offset-brand-navy"
              >
                <a href={settings.phoneHref}>
                  <Phone className="size-4" aria-hidden />
                  {settings.phone}
                </a>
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

            {(settings.phones.length > 1 || settings.whatsappNumbers.length > 1) && (
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-white/80">
                {settings.phones.slice(1).map((p) => (
                  <a
                    key={`${p.label}-${p.href}`}
                    href={p.href}
                    className="inline-flex items-center gap-1.5 font-medium tabular-nums hover:text-white hover:underline"
                  >
                    <Phone className="size-3.5 text-brand-sky" aria-hidden />
                    <span>
                      {p.label}: {p.display}
                    </span>
                  </a>
                ))}
                {settings.whatsappNumbers.slice(1).map((w) => (
                  <a
                    key={`${w.label}-${w.number}`}
                    href={whatsappLink(undefined, w.number, settings.shortName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium tabular-nums hover:text-white hover:underline"
                  >
                    <MessageCircle className="size-3.5 text-whatsapp" aria-hidden />
                    <span>
                      {w.label}: {w.display}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right 5 cols: Structured Quick-Fill Material Matrix */}
          <div className="rounded-sm border border-white/18 bg-brand-navy-darkest/75 p-5 backdrop-blur-[2px] sm:p-7 lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-brand-sky">
              Quick enquiry pre-fill
            </p>
            <p className="mt-1.5 text-sm text-white/75">
              Select a material group to jump to the enquiry form below with that category ready.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {homeProductCategories.map((cat) => (
                <button
                  key={cat.q}
                  type="button"
                  onClick={() => quickFillInquiry(cat.label)}
                  className="group flex min-h-12 cursor-pointer items-center justify-between rounded-sm border border-white/20 bg-white/[0.06] px-4 py-3 text-left text-sm font-semibold text-white transition-[border-color,background-color] duration-[var(--duration-fast)] hover:border-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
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
    </section>
  );
}
