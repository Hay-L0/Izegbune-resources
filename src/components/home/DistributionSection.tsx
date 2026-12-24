import { claims, resolveClaim } from "@/lib/company-claims";
import { Reveal } from "@/components/site/Reveal";

type Step = {
  title: string;
  text: string;
};

const steps: Step[] = [
  {
    title: "Project requirements",
    text: "Share your product list, quantities, specifications and timeline.",
  },
  resolveClaim(claims.sourcing),
  resolveClaim(claims.pricing),
  resolveClaim(claims.delivery),
].filter((item): item is Step => item !== null);

/**
 * Clean light-surface supply process band replacing the redundant synthetic
 * placeholder banner. Uses only verified or neutral claim wording.
 */
export function DistributionSection() {
  return (
    <section
      id="distribution"
      aria-labelledby="distribution-heading"
      className="izems-public border-t border-border bg-surface py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-brand-steel sm:text-[13px]">
            How supply works
          </p>
          <h2
            id="distribution-heading"
            className="mt-3 text-balance font-display text-[clamp(1.85rem,3vw,2.65rem)] font-extrabold leading-[1.1] tracking-[-0.025em] text-ink"
          >
            Straightforward supply, from enquiry to dispatch.
          </h2>
          <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            Reach our team by phone, email or WhatsApp and we coordinate around your project
            schedule.
          </p>
        </Reveal>

        <ol className="mt-12 grid grid-cols-1 border-t border-border sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <Reveal
              as="li"
              key={step.title}
              delay={i * 55}
              className="border-b border-border py-7 sm:pr-7 lg:border-b-0 lg:border-r lg:px-6 lg:py-8 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
            >
              <span className="font-mono text-xs font-medium tabular-nums text-brand-steel">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-display text-lg font-bold tracking-tight text-ink">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
