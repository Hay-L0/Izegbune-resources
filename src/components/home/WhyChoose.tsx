import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { claims, resolveClaim, type TextClaim } from "@/lib/company-claims";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/Reveal";

type Feature = { title: string; text: string };

/** Claim-backed features switch to neutral wording (or disappear) until confirmed. */
function claimFeature(claim: TextClaim<{ title: string; text: string }>): Feature[] {
  const wording = resolveClaim(claim);
  return wording ? [{ title: wording.title, text: wording.text }] : [];
}

const features: Feature[] = [
  ...claimFeature(claims.quality),
  ...claimFeature(claims.pricing),
  ...claimFeature(claims.delivery),
  {
    title: "Wide Product Range",
    text: "Pipes, beams, sheets, rods and consumables, all in one place.",
  },
  {
    title: "Product Guidance",
    text: "Our team helps you choose the right material for every application.",
  },
  ...claimFeature(claims.trackRecord),
];

export function WhyChoose() {
  return (
    <section
      id="why"
      aria-labelledby="why-heading"
      className="izems-public border-t border-border bg-surface py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <Reveal className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="text-xs font-medium tracking-wide text-brand-steel sm:text-[13px]">
              Why IZEMS
            </p>
            <h2
              id="why-heading"
              className="mt-3 text-balance font-display text-[clamp(1.9rem,3.4vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink"
            >
              Why contractors and fabricators choose IZEMS.
            </h2>
            <p className="mt-5 max-w-[42ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
              Tell us what your project needs and we help you find the right materials and keep it
              moving forward.
            </p>
            <Button asChild variant="outline" size="lg" className="mt-8 h-12 px-7">
              <Link to="/products">
                Browse the catalogue
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </Reveal>

        <ol className="border-t border-border lg:col-span-7">
          {features.map((feature, i) => (
            <Reveal as="li" key={feature.title} delay={(i % 3) * 50}>
              <div className="grid grid-cols-[2.5rem_1fr] items-baseline gap-4 border-b border-border py-7 sm:grid-cols-[3.5rem_1fr] sm:gap-6 sm:py-8">
                <span className="font-mono text-xs font-medium tabular-nums text-brand-steel sm:text-sm">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                    {feature.title}
                  </h3>
                  <p className="mt-2 max-w-[54ch] text-base leading-relaxed text-muted-foreground">
                    {feature.text}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
