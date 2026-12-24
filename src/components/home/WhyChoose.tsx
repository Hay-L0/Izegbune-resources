import { ShieldCheck, Truck, Tags, Headphones, Boxes, Award } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { claims, resolveClaim, type TextClaim } from "@/lib/company-claims";
import { Reveal } from "@/components/site/Reveal";

type Feature = { icon: typeof ShieldCheck; title: string; text: string };

/** Claim-backed features switch to neutral wording (or disappear) until confirmed. */
function claimFeature(
  icon: Feature["icon"],
  claim: TextClaim<{ title: string; text: string }>,
): Feature[] {
  const wording = resolveClaim(claim);
  return wording ? [{ icon, title: wording.title, text: wording.text }] : [];
}

const features: Feature[] = [
  ...claimFeature(ShieldCheck, claims.quality),
  ...claimFeature(Tags, claims.pricing),
  ...claimFeature(Truck, claims.delivery),
  {
    icon: Boxes,
    title: "Wide Product Range",
    text: "Pipes, beams, sheets, rods and consumables, all in one place.",
  },
  {
    icon: Headphones,
    title: "Product Guidance",
    text: "Our team helps you choose the right material for every application.",
  },
  ...claimFeature(Award, claims.trackRecord),
];

export function WhyChoose() {
  return (
    <section id="why" className="izems-public bg-white py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <Reveal className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h2 className="text-balance font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl lg:text-5xl">
              Why contractors and fabricators choose IZEMS.
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-ink/75 sm:text-lg">
              Tell us what your project needs and we help you find the right materials and keep it
              moving forward.
            </p>
            <Link
              to="/products"
              className="mt-8 inline-flex h-12 items-center rounded-md border border-ink/30 px-7 text-base font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel focus-visible:ring-offset-2"
            >
              Browse the catalogue
            </Link>
          </div>
        </Reveal>

        <ul className="lg:col-span-7">
          {features.map((feature, i) => (
            <Reveal as="li" key={feature.title} delay={(i % 3) * 60}>
              <div className="grid grid-cols-[auto_1fr] items-start gap-5 border-t border-alloy/50 py-7 last:border-b sm:gap-7 sm:py-8">
                <feature.icon className="mt-1 size-7 text-steel" strokeWidth={1.6} aria-hidden />
                <div>
                  <h3 className="font-display text-xl font-bold text-ink sm:text-2xl">
                    {feature.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-base leading-relaxed text-ink/70">
                    {feature.text}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
