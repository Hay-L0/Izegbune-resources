import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, CheckCircle2, MapPin, Phone } from "lucide-react";
import ownerFallback from "@/assets/owner.jpg";
import aboutBg from "@/assets/about-bg.jpg";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { PageHeaderBand } from "@/components/site/PageHeaderBand";
import { AnimatedButton } from "@/components/ui/animated-button";
import { LineHoverLink } from "@/components/ui/line-hover-link";
import { claims, resolveClaim } from "@/lib/company-claims";
import { homeProductCategories } from "@/lib/home-media";
import { formatShortLocation, getSiteSettingsFromMatches, whatsappLink } from "@/lib/site-config";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { commitments, industries } from "@/lib/site-content";

export const Route = createFileRoute("/about")({
  head: ({ matches }) => {
    const settings = getSiteSettingsFromMatches(matches);
    const title = `About Us | ${settings.name}`;
    const description =
      resolveClaim(claims.aboutExperience)?.text ||
      `${settings.name} — commercial steel stockists and industrial building material suppliers in Lagos, Nigeria.`;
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
  component: AboutPage,
});

function AboutPage() {
  const settings = useSiteSettings();
  const ownerImage = settings.ownerImageUrl || ownerFallback;
  const experience = resolveClaim(claims.aboutExperience);
  const trackRecord = resolveClaim(claims.trackRecord);
  const sourcing = resolveClaim(claims.sourcing);

  return (
    <PublicPageShell>
      <PageHeaderBand
        surface="mist"
        crumbs={[{ label: "Home", to: "/" }, { label: "About Us" }]}
        eyebrow={`Company profile · ${settings.name}`}
        title="Commercial steel supply built on accountable leadership"
        description={
          experience?.text ||
          "We help contractors, fabricators and developers source steel and building materials for active construction and engineering schedules."
        }
        rightSlot={
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <AnimatedButton asChild variant="brand" size="lg" className="h-11 rounded-sm px-6">
              <Link to="/quote">
                <span>Request a Quote</span>
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </AnimatedButton>
            <Link
              to="/products"
              className="inline-flex h-11 items-center justify-center rounded-sm border border-border-strong bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Browse Products
            </Link>
          </div>
        }
      />

      {/* Editorial Leadership Feature */}
      <section aria-labelledby="leadership-heading" className="border-b border-border bg-surface py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="lg:col-span-5">
              <figure className="mx-auto max-w-[400px] lg:mx-0 lg:max-w-none">
                <div className="overflow-hidden rounded-sm border border-border bg-brand-navy-darkest shadow-sm">
                  <div className="aspect-[4/5] w-full overflow-hidden">
                    <img
                      src={ownerImage}
                      alt={`${settings.founder.name}, ${settings.founder.role} at ${settings.name}`}
                      width={640}
                      height={800}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="size-full object-cover object-top"
                    />
                  </div>
                </div>
                <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <p className="font-display text-lg font-extrabold text-ink">
                      {settings.founder.name}
                    </p>
                    <p className="text-sm font-medium text-brand-steel">{settings.founder.role}</p>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">
                    {formatShortLocation(settings.address).replace(", ", " · ")}
                  </span>
                </figcaption>
              </figure>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-steel">
                Executive Stewardship
              </p>
              <h2
                id="leadership-heading"
                className="mt-2.5 max-w-[20ch] text-balance font-display text-[clamp(1.85rem,3.2vw,2.85rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink"
              >
                Direct oversight across specification, pricing and dispatch.
              </h2>

              <div className="mt-5 space-y-4 text-base leading-[1.72] text-foreground/85 sm:text-[17px]">
                <p>
                  Under the direction of {settings.founder.name}, {settings.name} works with
                  civil contractors, structural engineers, fabrication workshops and commercial
                  resellers who need exact profiles rather than approximate substitutes.
                </p>
                <p>
                  From our commercial office at {settings.address}, quotations are reviewed
                  against real project requirements — dimensions, thickness, grade and site delivery
                  window — before confirmation.
                </p>
                {trackRecord && <p>{trackRecord.text}</p>}
              </div>

              <div className="mt-8 grid gap-4 border-y border-border py-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-brand-steel" aria-hidden />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                      Commercial Office
                    </p>
                    <p className="mt-1 text-sm font-medium text-ink">{settings.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-brand-steel" aria-hidden />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                      Direct Trade Lines
                    </p>
                    <div className="mt-1 flex flex-col gap-1">
                      {settings.phones.map((p) => (
                        <a
                          key={`${p.label}-${p.href}`}
                          href={p.href}
                          className="inline-flex items-baseline gap-2 text-sm font-semibold tabular-nums text-brand hover:underline"
                        >
                          <span>{p.display}</span>
                          <span className="text-xs font-normal text-muted-foreground">
                            ({p.label})
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <LineHoverLink
                  to="/services"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand"
                >
                  <span>Explore our supply workflow</span>
                  <ArrowUpRight className="size-4" aria-hidden />
                </LineHoverLink>
                <LineHoverLink
                  to="/contact"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink"
                >
                  <span>Message our trade desk</span>
                  <ArrowRight className="size-4" aria-hidden />
                </LineHoverLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operating Commitments & Stock Plate */}
      <section
        aria-labelledby="commitments-heading"
        className="izems-chromatic-mist border-b border-border py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-steel">
                Commercial Standards
              </p>
              <h2
                id="commitments-heading"
                className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink"
              >
                How every order is handled
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                Every enquiry is matched against documented grades and availability before formal
                terms are issued.
              </p>

              <div className="mt-8 overflow-hidden rounded-sm border border-border bg-brand-navy-darkest">
                <img
                  src={aboutBg}
                  alt="Coiled and stacked steel stock prepared inside an industrial hall"
                  width={960}
                  height={620}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <ul className="divide-y divide-border border-y border-border bg-surface">
                {commitments.map((item, idx) => (
                  <li key={item.title} className="grid gap-3 p-6 sm:grid-cols-[3rem_1fr] sm:p-8">
                    <span className="font-mono text-sm font-semibold text-brand-steel">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                        <CheckCircle2 className="size-4 shrink-0 text-brand" aria-hidden />
                        <span>{item.title}</span>
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {item.text}
                      </p>
                    </div>
                  </li>
                ))}
                {sourcing && (
                  <li className="grid gap-3 p-6 sm:grid-cols-[3rem_1fr] sm:p-8">
                    <span className="font-mono text-sm font-semibold text-brand-steel">
                      0{commitments.length + 1}
                    </span>
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                        <CheckCircle2 className="size-4 shrink-0 text-brand" aria-hidden />
                        <span>{sourcing.title}</span>
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {sourcing.text}
                      </p>
                    </div>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Product Ranges & Industries Matrix */}
      <section aria-labelledby="ranges-heading" className="border-b border-border bg-surface py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-steel">
                Catalogue &amp; Sectors
              </p>
              <h2
                id="ranges-heading"
                className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-ink"
              >
                Core product lines &amp; industries supplied
              </h2>
            </div>
            <LineHoverLink to="/products" className="text-sm font-semibold text-brand">
              View live catalogue
            </LineHoverLink>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {homeProductCategories.map((cat) => (
              <Link
                key={cat.q}
                to="/products"
                search={{ q: cat.q }}
                className="group flex flex-col overflow-hidden rounded-sm border border-border bg-surface transition-[border-color,box-shadow] duration-[var(--duration-normal)] hover:border-brand-steel hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="aspect-[16/10] overflow-hidden border-b border-border bg-surface-sunken">
                  <img
                    src={cat.image}
                    alt={cat.alt}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: cat.position }}
                    className="size-full object-cover transition-transform duration-500 ease-[var(--ease-industrial)] group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="font-mono text-xs text-brand-steel">{cat.index}</span>
                  <h3 className="mt-1 font-display text-lg font-bold text-ink group-hover:text-brand">
                    {cat.label}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {cat.summary}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-12 grid gap-4 border-t border-border pt-10 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind) => (
              <div key={ind.id} className="rounded-sm border border-border bg-surface-sunken/55 p-5">
                <h3 className="font-display text-base font-bold text-ink">{ind.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{ind.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Commercial CTA Band */}
      <section aria-labelledby="about-cta-heading" className="izems-chromatic-cobalt izems-chromatic-bars py-16 text-white sm:py-20">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-sky">
              Project Readiness
            </p>
            <h2
              id="about-cta-heading"
              className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
            >
              Share your bill of quantities for a formal quotation.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-white/80 sm:text-base">
              Receive stock availability, commercial pricing and dispatch coordination directly from{" "}
              {settings.founder.name} and our team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <AnimatedButton asChild variant="brand" size="lg" className="h-12 rounded-sm px-7">
              <Link to="/quote">
                <span>Open Quotation Desk</span>
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </AnimatedButton>
            <ButtonWhatsapp />
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}

function ButtonWhatsapp() {
  const settings = useSiteSettings();
  return (
    <div className="flex flex-wrap gap-2.5">
      {settings.whatsappNumbers.map((w) => (
        <a
          key={`${w.label}-${w.number}`}
          href={whatsappLink(
            `Hello ${settings.shortName}, I'd like to discuss steel supply for an upcoming project.`,
            w.number,
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center justify-center rounded-sm border border-white/30 bg-white/10 px-5 text-sm font-semibold tabular-nums text-white transition-colors hover:border-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
        >
          {w.label}: {w.display}
        </a>
      ))}
    </div>
  );
}
