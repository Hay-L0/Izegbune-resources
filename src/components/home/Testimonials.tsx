import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import { cn } from "@/lib/utils";

type Testimonial = {
  name: string;
  role: string;
  company: string;
  city: string;
  rating: number;
  text: string;
};

/**
 * NEEDS BUSINESS CONFIRMATION: these testimonials were carried over from the
 * original site. Confirm each customer has agreed to be quoted, or replace the
 * entries. Customer email addresses that used to sit alongside them have been
 * removed so they are never published.
 */
const testimonials: Testimonial[] = [
  {
    name: "Chidi Okafor",
    role: "Managing Director",
    company: "Okafor Construction Ltd",
    city: "Lagos",
    rating: 5,
    text: "IZEMS has been our go-to steel supplier for three years. The quality is consistent, the pricing is transparent, and deliveries always arrive on schedule. They understand large projects.",
  },
  {
    name: "Aisha Bello",
    role: "Project Manager",
    company: "Sahel Developments",
    city: "Abuja",
    rating: 4,
    text: "Their team helped us spec the right beams for a major build. Professional, responsive and fairly priced. A delivery ran a day late once, but they kept me updated the whole way.",
  },
  {
    name: "Emeka Nwosu",
    role: "Workshop Owner",
    company: "Nwosu Fabrication",
    city: "Onitsha",
    rating: 5,
    text: "Great range of pipes and rods, and the WhatsApp ordering makes restocking effortless. Genuine material every single time — highly recommended.",
  },
  {
    name: "Grace Adeyemi",
    role: "Real Estate Developer",
    company: "Adeyemi Estates",
    city: "Ibadan",
    rating: 5,
    text: "Reliable supply at scale. IZEMS understands deadlines and rarely lets our sites run short on materials. That reliability is worth a great deal to us.",
  },
  {
    name: "Ibrahim Musa",
    role: "Civil Engineer",
    company: "Northgate Consultants",
    city: "Kano",
    rating: 5,
    text: "Ordered H-beams and rebar for a two-storey project. Genuine quality and the invoice matched the quote exactly. No surprises — exactly how business should be done.",
  },
  {
    name: "Ngozi Eze",
    role: "Hardware Store Owner",
    company: "Eze Hardware",
    city: "Enugu",
    rating: 4,
    text: "Good wholesale prices and the stock is always available. I'd love slightly faster replies on email, but overall a solid, dependable partner for my shop.",
  },
  {
    name: "Tunde Balogun",
    role: "Site Foreman",
    company: "Balogun Builders",
    city: "Lagos",
    rating: 5,
    text: "The galvanized pipes we got have held up perfectly through two rainy seasons. Strong material and honest people — we keep coming back.",
  },
  {
    name: "Fatima Sani",
    role: "Procurement Officer",
    company: "Sani Projects",
    city: "Abuja",
    rating: 4,
    text: "Products are good and prices fair. Our first order had a small mix-up on quantities, but their team sorted it out quickly and professionally. Trustworthy.",
  },
];

export function Testimonials() {
  const [active, setActive] = useState(0);
  const n = testimonials.length;
  const t = testimonials[active];
  const go = (i: number) => setActive(((i % n) + n) % n);

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="izems-public border-t border-border bg-surface-sunken py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <Reveal className="lg:col-span-4">
          <p className="text-xs font-medium tracking-wide text-brand-steel sm:text-[13px]">
            Customer feedback
          </p>
          <h2
            id="testimonials-heading"
            className="mt-3 text-balance font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.025em] text-ink"
          >
            What customers say about working with us.
          </h2>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">
            Feedback from the contractors, engineers and traders we supply.
          </p>

          <div className="mt-8 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => go(active - 1)}
              aria-label="Previous testimonial"
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-md border border-border-strong bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-sunken"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              aria-label="Next testimonial"
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-md border border-border-strong bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-sunken"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
            <p
              className="ml-2 font-mono text-xs tabular-nums text-muted-foreground"
              aria-live="polite"
            >
              {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </p>
          </div>
        </Reveal>

        <Reveal delay={60} className="lg:col-span-8">
          <figure
            key={active}
            className="animate-[izems-fade-in_0.4s_ease] motion-reduce:animate-none"
          >
            <div className="flex gap-1" role="img" aria-label={`${t.rating} out of 5 stars`}>
              {Array.from({ length: 5 }).map((_, s) => (
                <Star
                  key={s}
                  aria-hidden
                  className={cn(
                    "size-4",
                    s < t.rating ? "fill-brand-steel text-brand-steel" : "text-alloy/60",
                  )}
                />
              ))}
            </div>
            <blockquote className="mt-6 text-balance font-display text-2xl font-bold leading-snug tracking-tight text-ink sm:text-3xl lg:text-[2rem]">
              “{t.text}”
            </blockquote>
            <figcaption className="mt-8 border-t border-border pt-5">
              <span className="block font-display text-base font-bold text-ink">{t.name}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {t.role}, {t.company} · {t.city}
              </span>
            </figcaption>
          </figure>

          <div className="mt-8 flex gap-2" role="group" aria-label="Choose testimonial">
            {testimonials.map((item, i) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show testimonial from ${item.name}`}
                aria-current={i === active ? "true" : undefined}
                className="group flex-1 cursor-pointer py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface-sunken"
              >
                <span
                  className={cn(
                    "block h-[2px] w-full transition-colors duration-[var(--duration-fast)]",
                    i === active ? "bg-brand" : "bg-border-strong/50 group-hover:bg-brand-steel",
                  )}
                />
              </button>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
