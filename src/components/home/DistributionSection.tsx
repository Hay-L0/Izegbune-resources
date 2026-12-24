import placeholderSupply from "@/assets/placeholder-supply.jpg";
import { claims, resolveClaim } from "@/lib/company-claims";
import { Reveal } from "@/components/site/Reveal";

const points = [
  resolveClaim(claims.sourcing),
  resolveClaim(claims.delivery),
  {
    title: "Project requirements",
    text: "Share your quantities, specifications and timeline and we plan supply around them.",
  },
  {
    title: "Customer support",
    text: "A team that answers by phone, email and WhatsApp.",
  },
].filter((p): p is { title: string; text: string } => p !== null);

export function DistributionSection() {
  return (
    <section
      id="distribution"
      className="izems-public relative isolate overflow-hidden bg-ink text-white"
    >
      <img
        src={placeholderSupply}
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-10 size-full object-cover"
        style={{ objectPosition: "center" }}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/95 via-ink/75 to-ink/30" />

      <div className="mx-auto max-w-7xl px-4 pb-14 pt-24 sm:px-6 sm:pt-32 lg:px-8">
        <Reveal>
          <h2 className="max-w-3xl text-balance font-display text-3xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
            Reliable supply, from sourcing to site.
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85">
            Steel supply only works when it arrives when and where the project needs it. We plan
            around your requirements and keep you informed.
          </p>
        </Reveal>

        <dl className="mt-16 grid gap-px overflow-hidden border-t border-white/25 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((p) => (
            <div
              key={p.title}
              className="py-6 pr-6 lg:border-r lg:border-white/15 lg:last:border-r-0"
            >
              <dt className="font-display text-lg font-bold">{p.title}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-white/75">{p.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
