import { BadgeCheck, Quote, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export type Testimonial = {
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
export const testimonials: Testimonial[] = [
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
    rating: 5,
    text: "Been stocking their building materials since 2021. Good margins, fast dispatch, and their support team is always just a message away. Couldn't ask for a better supplier.",
  },
  {
    name: "Tunde Bakare",
    role: "Site Supervisor",
    company: "Bakare Structures",
    city: "Port Harcourt",
    rating: 5,
    text: "Consistent gauge on sheets and clean finishes on every steel rod order. Makes planning pours and fabrication schedules much easier.",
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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function TestimonialCardBody({
  item,
  brandName,
  compact = false,
}: {
  item: Testimonial;
  brandName: string;
  compact?: boolean;
}) {
  return (
    <figure className="flex flex-1 flex-col justify-between">
      <div className="flex items-center justify-between gap-4">
        <div
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full bg-[#eef4fc] text-brand-steel",
            compact ? "size-10 sm:size-11" : "size-12",
          )}
        >
          <Quote className={compact ? "size-4 sm:size-5" : "size-5"} aria-hidden />
        </div>

        <div className="flex gap-1" role="img" aria-label={`${item.rating} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, s) => (
            <Star
              key={s}
              aria-hidden
              className={cn(
                compact ? "size-3.5 sm:size-4" : "size-4",
                s < item.rating ? "fill-gold text-gold" : "text-alloy/55",
              )}
            />
          ))}
        </div>
      </div>

      <blockquote
        className={cn(
          "text-ink/85",
          compact
            ? "my-4 text-sm leading-[1.6] sm:text-[15px]"
            : "my-6 text-base leading-[1.65] lg:my-7 lg:text-[1.06rem] lg:leading-[1.68]",
        )}
      >
        “{item.text.replaceAll("IZEMS", brandName)}”
      </blockquote>

      <figcaption
        className={cn(
          "flex items-center border-t border-border/75",
          compact ? "gap-3 pt-3.5" : "gap-3.5 pt-5",
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full bg-brand font-display font-bold tracking-tight text-white shadow-xs",
            compact ? "size-10 text-xs sm:size-11 sm:text-sm" : "size-12 text-sm",
          )}
        >
          {getInitials(item.name)}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "truncate font-display font-bold text-brand",
                compact ? "text-sm sm:text-base" : "text-base",
              )}
            >
              {item.name}
            </span>
            <BadgeCheck className="size-4 shrink-0 text-brand-steel" aria-hidden />
          </div>
          <p
            className={cn(
              "truncate text-foreground/80",
              compact ? "text-xs sm:text-sm" : "text-sm",
            )}
          >
            {item.role}, {item.company}
          </p>
          <p
            className={cn(
              "truncate text-muted-foreground",
              compact ? "text-[11px] sm:text-xs" : "text-xs",
            )}
          >
            {item.city}, Nigeria
          </p>
        </div>
      </figcaption>
    </figure>
  );
}
