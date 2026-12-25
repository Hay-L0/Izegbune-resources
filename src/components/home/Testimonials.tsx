import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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

const ROTATE_MS = 6500;
const RESUME_DELAY_MS = 1800;

/**
 * Customer Feedback (`#testimonials`) — Zero Manual Playback Controls:
 * - Zero visible Play, Pause, Next, Previous buttons or carousel navigation arrows.
 * - Preserves the original luminous `.izems-testimonials` sky-blue radial wash and two-column
 *   editorial positioning on desktop.
 * - Desktop (`lg+`): Cycles automatically; pauses automatically while pointer hovers or
 *   keyboard focus sits inside the reading card and resumes automatically on exit.
 * - Mobile (`<lg`): Distinct touch-swipe horizontal card deck (`touch-pan-y` preserves
 *   vertical page scroll) that autoplays independently, suspends while touching/reading,
 *   and resumes smoothly after touch ends.
 */
export function Testimonials() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [desktopHovered, setDesktopHovered] = useState(false);
  const [desktopFocused, setDesktopFocused] = useState(false);
  const [mobileTouching, setMobileTouching] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const desktopBarRef = useRef<HTMLDivElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);
  const elapsedRef = useRef(0);
  const resumeTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const n = testimonials.length;
  const current = testimonials[active];
  const isPaused = desktopHovered || desktopFocused || mobileTouching || prefersReducedMotion;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) window.clearTimeout(resumeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const syncBars = (ratio: number) => {
      const value = `scaleX(${Math.max(0, Math.min(1, ratio))})`;
      if (desktopBarRef.current) desktopBarRef.current.style.transform = value;
      if (mobileBarRef.current) mobileBarRef.current.style.transform = value;
    };

    if (isPaused) {
      syncBars(elapsedRef.current / ROTATE_MS);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 120);
      lastTime = now;
      elapsedRef.current += dt;

      if (elapsedRef.current >= ROTATE_MS) {
        elapsedRef.current = 0;
        syncBars(0);
        setDirection(1);
        setActive((prev) => (prev + 1) % n);
        return;
      }

      syncBars(elapsedRef.current / ROTATE_MS);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, isPaused, n]);

  function clearResumeTimer() {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }

  function onMobileTouchStart(e: React.TouchEvent) {
    clearResumeTimer();
    setMobileTouching(true);
    const touch = e.touches[0];
    if (touch) {
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }
  }

  function onMobileTouchEnd(e: React.TouchEvent) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];

    if (start && touch) {
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        elapsedRef.current = 0;
        if (dx < 0) {
          setDirection(1);
          setActive((prev) => (prev + 1) % n);
        } else {
          setDirection(-1);
          setActive((prev) => (prev - 1 + n) % n);
        }
      }
    }

    clearResumeTimer();
    resumeTimerRef.current = window.setTimeout(() => {
      setMobileTouching(false);
    }, RESUME_DELAY_MS);
  }

  function onMobileTouchCancel() {
    touchStartRef.current = null;
    clearResumeTimer();
    resumeTimerRef.current = window.setTimeout(() => {
      setMobileTouching(false);
    }, RESUME_DELAY_MS);
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      aria-roledescription="carousel"
      className="izems-public izems-testimonials relative overflow-hidden border-b border-border py-20 sm:py-24 lg:py-28"
    >
      <div aria-hidden="true" className="izems-testimonials-bg" />
      <div aria-hidden="true" className="izems-testimonials-shape izems-testimonials-shape--1" />
      <div aria-hidden="true" className="izems-testimonials-shape izems-testimonials-shape--2" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
        {/* ============================================================
            DESKTOP & LAPTOP (lg+): Preserved Two-Column Autoplay Stage
           ============================================================ */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold tracking-[0.04em] text-brand sm:text-[13px]">
              Customer feedback
            </p>
            <h2
              id="testimonials-heading"
              className="mt-3 text-balance font-display text-[clamp(1.95rem,3vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink"
            >
              What customers say about working with us.
            </h2>
            <p className="mt-4 max-w-[38ch] text-base leading-relaxed text-muted-foreground">
              Feedback from the contractors, engineers and traders we supply.
            </p>

            {/* Passive progress indicator (zero manual playback controls) */}
            <div className="mt-8 space-y-3" aria-hidden="true">
              <div className="flex items-center justify-between font-mono text-xs tabular-nums text-muted-foreground">
                <span>
                  {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                </span>
                <span className="text-[11px] text-brand-steel">
                  {desktopHovered || desktopFocused ? "Reading" : "Auto-advancing"}
                </span>
              </div>
              <div className="grid grid-cols-8 gap-1.5">
                {testimonials.map((item, idx) => (
                  <span
                    key={item.name}
                    className={cn(
                      "block h-1 rounded-full transition-colors duration-300",
                      idx === active ? "bg-brand" : "bg-brand-navy/15",
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Reading Surface: Hover or Focus pauses automatically; leaves resume */}
          <div
            tabIndex={0}
            aria-label={`Customer testimonial ${active + 1} of ${n} from ${current.name}. Hover or focus to pause rotation.`}
            aria-live={desktopFocused ? "polite" : "off"}
            onMouseEnter={() => setDesktopHovered(true)}
            onMouseLeave={() => setDesktopHovered(false)}
            onFocusCapture={() => setDesktopFocused(true)}
            onBlurCapture={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setDesktopFocused(false);
              }
            }}
            className="relative overflow-hidden rounded-sm border border-brand-navy/12 bg-surface/95 p-10 shadow-md backdrop-blur-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring xl:p-12 lg:col-span-8"
          >
            {/* Subtle top hairline progress cue */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-brand-sky/30"
            >
              <div
                ref={desktopBarRef}
                style={{ transform: "scaleX(0)" }}
                className="h-full w-full origin-left bg-gradient-to-r from-brand to-brand-steel will-change-transform"
              />
            </div>

            <div className="min-h-[250px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.figure
                  key={active}
                  initial={{ opacity: 0, x: direction * 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -16 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="flex min-h-[250px] flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
                    <div
                      className="flex gap-1"
                      role="img"
                      aria-label={`${current.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star
                          key={s}
                          aria-hidden
                          className={cn(
                            "size-4",
                            s < current.rating
                              ? "fill-gold text-gold"
                              : "text-alloy/55",
                          )}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                      {current.city}
                    </span>
                  </div>

                  <blockquote className="my-7 text-balance font-display text-[clamp(1.55rem,2.1vw,2.05rem)] font-bold leading-[1.3] tracking-[-0.02em] text-ink">
                    “{current.text}”
                  </blockquote>

                  <figcaption className="flex items-end justify-between border-t border-border pt-5">
                    <div>
                      <span className="block font-display text-lg font-bold text-ink">
                        {current.name}
                      </span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">
                        {current.role}, {current.company}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-mono text-3xl font-light tabular-nums leading-none text-brand/25"
                    >
                      {String(active + 1).padStart(2, "0")}
                    </span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ============================================================
            MOBILE & TABLET (<lg): Swipe-Friendly Autoplaying Card Deck
           ============================================================ */}
        <div className="lg:hidden">
          <p className="text-xs font-semibold tracking-[0.04em] text-brand">
            Customer feedback
          </p>
          <h2 className="mt-2.5 text-balance font-display text-[1.95rem] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[2.25rem]">
            What customers say about working with us.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Feedback from the contractors, engineers and traders we supply. Swipe across to read at
            your pace.
          </p>

          {/* Touch-swipeable autoplay region (`touch-pan-y` keeps vertical page scroll smooth) */}
          <div
            onTouchStart={onMobileTouchStart}
            onTouchEnd={onMobileTouchEnd}
            onTouchCancel={onMobileTouchCancel}
            aria-label={`Customer testimonial ${active + 1} of ${n} from ${current.name}. Swipe left or right to read other customer quotes.`}
            aria-live="off"
            className="touch-pan-y relative mt-7 overflow-hidden rounded-sm border border-brand-navy/15 bg-surface shadow-sm"
          >
            {/* Chromatic top accent strip + progress indicator */}
            <div className="h-[3px] w-full bg-brand-sky/30" aria-hidden="true">
              <div
                ref={mobileBarRef}
                style={{ transform: "scaleX(0)" }}
                className="h-full w-full origin-left bg-gradient-to-r from-brand to-brand-steel will-change-transform"
              />
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <div
                  className="flex gap-1"
                  role="img"
                  aria-label={`${current.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      aria-hidden
                      className={cn(
                        "size-4",
                        s < current.rating
                          ? "fill-gold text-gold"
                          : "text-alloy/55",
                      )}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                </span>
              </div>

              <div className="mt-5 min-h-[196px]">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.figure
                    key={active}
                    initial={{ opacity: 0, x: direction * 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -24 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <blockquote className="font-display text-lg font-bold leading-[1.4] tracking-tight text-ink sm:text-xl">
                      “{current.text}”
                    </blockquote>
                    <figcaption className="mt-6 border-t border-border pt-4">
                      <span className="block font-display text-base font-bold text-ink">
                        {current.name}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {current.role}, {current.company} · {current.city}
                      </span>
                    </figcaption>
                  </motion.figure>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Passive mobile progress segments (zero manual playback controls) */}
          <div className="mt-4 grid grid-cols-8 gap-1.5" aria-hidden="true">
            {testimonials.map((item, idx) => (
              <span
                key={item.name}
                className={cn(
                  "block h-1 rounded-full transition-colors duration-300",
                  idx === active ? "bg-brand" : "bg-brand-navy/15",
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
