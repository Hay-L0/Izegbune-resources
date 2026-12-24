import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import ownerFallback from "@/assets/owner.jpg";
import aboutBg from "@/assets/about-bg.jpg";
import { siteConfig } from "@/lib/site-config";
import { claims, resolveClaim } from "@/lib/company-claims";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/Reveal";

export function AboutSection({ ownerImage }: { ownerImage?: string }) {
  const owner = ownerImage || ownerFallback;
  const aboutText = resolveClaim(claims.aboutExperience)?.text;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="izems-public border-t border-border bg-surface py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        {/* Left editorial image composition: industrial hall + grounded founder portrait */}
        <Reveal className="lg:col-span-5">
          <div className="relative mx-auto max-w-md pb-16 sm:pb-20 lg:mx-0 lg:max-w-none">
            <div className="overflow-hidden rounded-sm border border-border bg-brand-navy-darkest">
              <img
                src={aboutBg}
                alt="Industrial steel coils inside a steel warehouse"
                width={900}
                height={1125}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="aspect-[4/5] w-full object-cover object-center"
              />
            </div>

            <figure className="absolute bottom-0 right-0 w-[56%] max-w-[252px] overflow-hidden rounded-sm border border-border bg-surface p-1.5 shadow-lg">
              <img
                src={owner}
                alt={siteConfig.founder.name}
                width={400}
                height={400}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="aspect-square w-full rounded-[2px] object-cover object-top"
              />
              <figcaption className="px-2 pb-1.5 pt-2.5">
                <span className="block font-display text-sm font-bold leading-snug text-ink">
                  {siteConfig.founder.name}
                </span>
                <span className="block text-xs leading-snug text-muted-foreground">
                  {siteConfig.founder.role}
                </span>
              </figcaption>
            </figure>
          </div>
        </Reveal>

        {/* Right editorial introduction */}
        <Reveal delay={60} className="lg:col-span-7">
          <p className="text-xs font-medium tracking-wide text-brand-steel sm:text-[13px]">
            About IZEMS
          </p>
          <h2
            id="about-heading"
            className="mt-3 max-w-2xl text-balance font-display text-[clamp(1.9rem,3.4vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink"
          >
            Steel and building materials, supplied by people who know the trade.
          </h2>

          <div className="mt-6 max-w-[60ch] space-y-4 text-base leading-relaxed text-foreground/80 sm:text-lg">
            <p>
              {siteConfig.name} supplies steel and building materials. {aboutText}
            </p>
            <p>
              From structural beams to specialised pipes and welding consumables, our range is
              organized around the practical demands of construction, fabrication and industrial
              work.
            </p>
          </div>

          {/* Concise factual profile strip (no duplicate claims from Why IZEMS) */}
          <dl className="mt-9 grid gap-6 border-y border-border py-6 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Leadership</dt>
              <dd className="mt-1 font-display text-sm font-bold text-ink">
                {siteConfig.founder.name}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Location</dt>
              <dd className="mt-1 font-display text-sm font-bold text-ink">
                Ikotun, Lagos, Nigeria
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">Supply focus</dt>
              <dd className="mt-1 font-display text-sm font-bold text-ink">
                Steel &amp; industrial materials
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Button asChild variant="brand" size="lg" className="h-12 px-7">
              <Link to="/" hash="contact">
                Work with us
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-12 px-7">
              <Link to="/products">Browse products</Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
