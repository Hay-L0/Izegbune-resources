import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import ownerFallback from "@/assets/owner.jpg";
import aboutBg from "@/assets/about-bg.jpg";
import { siteConfig } from "@/lib/site-config";
import { commitments } from "@/lib/site-content";
import { claims, resolveClaim } from "@/lib/company-claims";
import { Reveal } from "@/components/site/Reveal";

export function AboutSection({ ownerImage }: { ownerImage?: string }) {
  const owner = ownerImage || ownerFallback;
  return (
    <section id="about" className="izems-public bg-white py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        {/* Image composition: tall warehouse photo with the founder offset over its corner */}
        <Reveal className="lg:col-span-5">
          <div className="relative mx-auto max-w-md pb-20 lg:mx-0 lg:max-w-none">
            <img
              src={aboutBg}
              alt="IZEMS steel warehouse"
              width={900}
              height={1125}
              loading="lazy"
              className="aspect-[4/5] w-[88%] rounded-sm object-cover"
            />
            <figure className="absolute bottom-0 right-0 w-[52%] max-w-[260px] border-[6px] border-white bg-white shadow-[0_18px_40px_-18px_rgba(11,31,58,0.45)]">
              <img
                src={owner}
                alt={siteConfig.founder.name}
                width={400}
                height={400}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
              <figcaption className="bg-white px-3 py-3">
                <span className="block font-display text-sm font-bold text-ink">
                  {siteConfig.founder.name}
                </span>
                <span className="block text-xs text-ink/60">{siteConfig.founder.role}</span>
              </figcaption>
            </figure>
          </div>
        </Reveal>

        <Reveal delay={80} className="lg:col-span-7 lg:pt-6">
          <h2 className="max-w-2xl text-balance font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl lg:text-5xl">
            Steel and building materials, supplied by people who know the trade.
          </h2>
          <div className="mt-7 max-w-2xl space-y-4 text-base leading-relaxed text-ink/75 sm:text-lg">
            <p>
              {siteConfig.name} supplies premium steel and building materials.{" "}
              {resolveClaim(claims.aboutExperience)?.text}
            </p>
            <p>
              From structural beams to specialised pipes and welding consumables, our range and
              industry expertise make us a practical partner for projects of every scale.
            </p>
          </div>

          <dl className="mt-10 grid border-t border-alloy/50 sm:grid-cols-2">
            {commitments.map((item, i) => (
              <div
                key={item.title}
                className={
                  "border-b border-alloy/50 py-6 sm:pr-8 " +
                  (i % 2 === 1 ? "sm:border-l sm:pl-8 sm:pr-0" : "")
                }
              >
                <dt className="font-display text-lg font-bold text-ink">{item.title}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-ink/70">{item.text}</dd>
              </div>
            ))}
          </dl>

          <Link
            to="/"
            hash="contact"
            className="mt-9 inline-flex h-12 items-center gap-2 rounded-md bg-brand px-7 text-base font-semibold text-white transition-colors hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel focus-visible:ring-offset-2"
          >
            Work with us <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
