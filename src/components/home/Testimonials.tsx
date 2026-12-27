import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Quote, Star } from "lucide-react";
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

const COUNT = testimonials.length;
const STEP_RAD = (Math.PI * 2) / COUNT;
/** Exact 10-second dwell per testimonial before smoothly advancing clockwise. */
const HOLD_MS = 10000;
const TRANSITION_MS = 1100;
const MOBILE_ROTATE_MS = HOLD_MS;
const RESUME_DELAY_MS = 2500;
const RING_RADIUS = 21;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const DEFAULT_RX = 540;
const DEFAULT_RY = 122;

const MOBILE_CARD_VARIANTS = {
  enter: ({ dir, reduced }: { dir: number; reduced: boolean }) => ({
    opacity: 0,
    x: reduced ? 0 : dir * 36,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: ({ dir, reduced }: { dir: number; reduced: boolean }) => ({
    opacity: 0,
    x: reduced ? 0 : dir * -36,
  }),
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function normalizeSignedAngle(rad: number): number {
  let a = rad % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Computes continuous clockwise elliptical 3D depth metrics for the coverflow showcase.
 * Increasing `orbitAngle` advances testimonials smoothly clockwise:
 *   front spotlight -> left wing -> softly blurred upper-back arc -> right wing -> front spotlight.
 * Scale, opacity, and blur share a unified smoothstep curve so cards never look staggered.
 */
function computeCoverflowOrbit(index: number, orbitAngle: number, rx: number, ry: number) {
  const theta = orbitAngle - index * STEP_RAD;
  const x = -rx * Math.sin(theta);
  const y = ry * Math.cos(theta);
  const frontness = (1 + Math.cos(theta)) / 2; // 1 = front spotlight, 0 = far back
  const eased = frontness * frontness * (3 - 2 * frontness);
  const scale = 0.6 + 0.4 * eased;
  const opacity = 0.26 + 0.74 * eased;
  const blurFactor = Math.max(0, 1 - eased * 1.12);
  const blurPx = blurFactor * blurFactor * 1.6;
  const zIndex = Math.round(10 + 30 * eased);
  return { x, y, frontness, scale, opacity, blurPx, zIndex };
}

/**
 * Customer Testimonials (`#testimonials`):
 * Combines the original sky-blue coverflow design (pill eyebrow, bold royal-navy
 * title, spacious rounded white cards with #eef4fc quote badge, 5 gold stars,
 * hairline divider, cobalt initials badge + verified check, and blurred flanking
 * background depth — with no dots, no orbit rings, and no center logo) with
 * calm, fluid continuous clockwise orbital rotation.
 */
export function Testimonials() {
  const [active, setActive] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);
  const [mobileTouching, setMobileTouching] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [radii, setRadii] = useState({ rx: DEFAULT_RX, ry: DEFAULT_RY });
  const [inView, setInView] = useState(true);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const mobileRingCircleRef = useRef<SVGCircleElement>(null);

  const orbitAngleRef = useRef(0);
  const desktopHoldElapsedRef = useRef(0);
  const transitionRef = useRef<{
    from: number;
    to: number;
    elapsedMs: number;
    durationMs: number;
    isManual: boolean;
  } | null>(null);
  const boostProgressRef = useRef<number[]>(Array.from({ length: COUNT }, () => 0));
  const radiiRef = useRef(radii);
  const hoveredRef = useRef<number | null>(null);
  const focusedRef = useRef<number | null>(null);
  const activeRef = useRef(0);
  const mobileElapsedRef = useRef(0);
  const resumeTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  radiiRef.current = radii;
  hoveredRef.current = hoveredIdx;
  focusedRef.current = focusedIdx;

  const isMobilePaused = mobileTouching || prefersReducedMotion;
  const current = testimonials[active];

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
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "160px 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (width <= 0 || height <= 0) return;
      const nextRx = Math.round(Math.max(240, Math.min(560, (width - 300) / 2)));
      const nextRy = Math.round(Math.max(76, Math.min(126, height * 0.22)));
      setRadii((prev) => (prev.rx === nextRx && prev.ry === nextRy ? prev : { rx: nextRx, ry: nextRy }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // Desktop continuous clockwise 3D elliptical rotation loop (compositor-driven)
  useEffect(() => {
    const applyPositions = (angle: number) => {
      const { rx, ry } = radiiRef.current;
      let bestIdx = 0;
      let bestFrontness = -1;

      for (let i = 0; i < COUNT; i++) {
        const el = cardRefs.current[i];
        const m = computeCoverflowOrbit(i, angle, rx, ry);
        const boost = boostProgressRef.current[i] ?? 0;

        if (m.frontness > bestFrontness) {
          bestFrontness = m.frontness;
          bestIdx = i;
        }

        if (el) {
          const finalScale = m.scale + (Math.max(m.scale, 1) - m.scale) * boost;
          const finalOpacity = m.opacity + (1 - m.opacity) * boost;
          const finalBlur = m.blurPx * (1 - boost);
          const finalZ = boost > 0.25 ? 50 : m.zIndex;

          el.style.transform = `translate3d(calc(-50% + ${m.x.toFixed(2)}px), calc(-50% + ${m.y.toFixed(2)}px), 0) scale(${finalScale.toFixed(4)})`;
          el.style.opacity = finalOpacity.toFixed(3);
          el.style.filter = finalBlur > 0.04 ? `blur(${finalBlur.toFixed(2)}px)` : "none";
          el.style.zIndex = String(finalZ);
        }
      }

      if (transitionRef.current === null && bestIdx !== activeRef.current) {
        activeRef.current = bestIdx;
        setActive(bestIdx);
      }
    };

    applyPositions(orbitAngleRef.current);

    if (prefersReducedMotion || !inView) return;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dtMs = Math.min(now - lastTime, 100);
      const dt = dtMs / 1000;
      lastTime = now;

      // Smoothly interpolate hover/focus emphasis per card without jarring snaps
      const boostBlend = 1 - Math.exp(-dt * 8.5);
      for (let i = 0; i < COUNT; i++) {
        const targetBoost = hoveredRef.current === i || focusedRef.current === i ? 1 : 0;
        const curr = boostProgressRef.current[i] ?? 0;
        boostProgressRef.current[i] =
          Math.abs(targetBoost - curr) < 0.002
            ? targetBoost
            : curr + (targetBoost - curr) * boostBlend;
      }

      const activeTransition = transitionRef.current;
      if (activeTransition !== null) {
        activeTransition.elapsedMs += dtMs;
        const progress = Math.min(1, activeTransition.elapsedMs / activeTransition.durationMs);
        const eased = easeInOutCubic(progress);
        orbitAngleRef.current =
          activeTransition.from + (activeTransition.to - activeTransition.from) * eased;

        if (progress >= 1) {
          orbitAngleRef.current = activeTransition.to;
          transitionRef.current = null;
          desktopHoldElapsedRef.current = 0;
        }
      } else {
        const paused = hoveredRef.current !== null || focusedRef.current !== null;
        if (!paused) {
          desktopHoldElapsedRef.current += dtMs;
          if (desktopHoldElapsedRef.current >= HOLD_MS) {
            desktopHoldElapsedRef.current = 0;
            const currentSlot = Math.round(orbitAngleRef.current / STEP_RAD);
            const targetAngle = (currentSlot + 1) * STEP_RAD;
            transitionRef.current = {
              from: orbitAngleRef.current,
              to: targetAngle,
              elapsedMs: 0,
              durationMs: TRANSITION_MS,
              isManual: false,
            };
          }
        }
      }

      applyPositions(orbitAngleRef.current);
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, inView, radii]);

  // Keep reduced-motion card spotlight & hover/focus synced without continuous motion
  useEffect(() => {
    if (!prefersReducedMotion) return;
    const { rx, ry } = radiiRef.current;
    for (let i = 0; i < COUNT; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const m = computeCoverflowOrbit(i, orbitAngleRef.current, rx, ry);
      const boost = hoveredIdx === i || focusedIdx === i ? 1 : 0;
      boostProgressRef.current[i] = boost;
      const finalScale = m.scale + (Math.max(m.scale, 1) - m.scale) * boost;
      const finalOpacity = m.opacity + (1 - m.opacity) * boost;
      const finalBlur = m.blurPx * (1 - boost);
      const finalZ = boost > 0.25 ? 50 : m.zIndex;

      el.style.transform = `translate3d(calc(-50% + ${m.x.toFixed(2)}px), calc(-50% + ${m.y.toFixed(2)}px), 0) scale(${finalScale.toFixed(4)})`;
      el.style.opacity = finalOpacity.toFixed(3);
      el.style.filter = finalBlur > 0.04 ? `blur(${finalBlur.toFixed(2)}px)` : "none";
      el.style.zIndex = String(finalZ);
    }
  }, [prefersReducedMotion, active, hoveredIdx, focusedIdx, radii]);

  // Mobile calm clockwise timer sweep around the quote badge
  useEffect(() => {
    const syncRing = (ratio: number) => {
      const clamped = Math.max(0, Math.min(1, ratio));
      if (mobileRingCircleRef.current) {
        mobileRingCircleRef.current.style.strokeDashoffset = String(
          RING_CIRCUMFERENCE * (1 - clamped),
        );
      }
    };

    if (isMobilePaused) {
      syncRing(prefersReducedMotion ? 1 : mobileElapsedRef.current / MOBILE_ROTATE_MS);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 120);
      lastTime = now;
      mobileElapsedRef.current += dt;

      if (mobileElapsedRef.current >= MOBILE_ROTATE_MS) {
        mobileElapsedRef.current = 0;
        syncRing(0);
        const next = (activeRef.current + 1) % COUNT;
        activeRef.current = next;
        setDirection(1);
        setActive(next);
        return;
      }

      syncRing(mobileElapsedRef.current / MOBILE_ROTATE_MS);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, isMobilePaused, prefersReducedMotion]);

  function clearResumeTimer() {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }

  function focusTestimonial(index: number) {
    const normalized = ((index % COUNT) + COUNT) % COUNT;
    activeRef.current = normalized;
    mobileElapsedRef.current = 0;
    desktopHoldElapsedRef.current = 0;
    setDirection(1);
    setActive(normalized);

    const desiredAngleMod = normalized * STEP_RAD;
    const delta = normalizeSignedAngle(desiredAngleMod - orbitAngleRef.current);
    if (prefersReducedMotion || Math.abs(delta) < 0.002) {
      orbitAngleRef.current += delta;
      transitionRef.current = null;
    } else {
      transitionRef.current = {
        from: orbitAngleRef.current,
        to: orbitAngleRef.current + delta,
        elapsedMs: 0,
        durationMs: TRANSITION_MS,
        isManual: true,
      };
    }
  }

  function onMobileTouchStart(e: React.TouchEvent) {
    clearResumeTimer();
    setMobileTouching(true);
    const touch = e.touches[0];
    if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function onMobileTouchEnd(e: React.TouchEvent) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];

    if (start && touch) {
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        const next =
          dx < 0 ? (activeRef.current + 1) % COUNT : (activeRef.current - 1 + COUNT) % COUNT;
        setDirection(dx < 0 ? 1 : -1);
        focusTestimonial(next);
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
      ref={sectionRef}
      id="testimonials"
      aria-labelledby="testimonials-heading"
      aria-roledescription="carousel"
      className="izems-public izems-testimonials relative overflow-hidden border-b border-border py-20 sm:py-24 lg:py-28"
    >
      <div aria-hidden="true" className="izems-testimonials-bg" />
      <div aria-hidden="true" className="izems-testimonials-shape izems-testimonials-shape--1" />
      <div aria-hidden="true" className="izems-testimonials-shape izems-testimonials-shape--2" />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
        {/* Centered Header Matching Original Design */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center justify-center rounded-full border border-brand-navy/10 bg-surface/95 px-4 py-1.5 shadow-xs">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-steel">
              Testimonials
            </span>
          </div>
          <h2
            id="testimonials-heading"
            className="mt-4 text-balance font-display text-[clamp(2rem,3.8vw,3.15rem)] font-extrabold leading-[1.08] tracking-[-0.028em] text-brand"
          >
            Trusted by builders across Nigeria
          </h2>
          <p className="mx-auto mt-3.5 max-w-[48ch] text-base leading-relaxed text-muted-foreground sm:text-[17px]">
            Contractors, engineers and traders rely on IZEMS for genuine steel, fair pricing and
            dependable delivery.
          </p>
        </div>

        {/* ============================================================
            DESKTOP & TABLET (md+): Continuous Clockwise Coverflow Motion
           ============================================================ */}
        <div
          ref={stageRef}
          className="relative mx-auto mt-10 hidden h-[520px] w-full max-w-[1460px] select-none md:block lg:mt-12 lg:h-[570px]"
          aria-live={focusedIdx !== null ? "polite" : "off"}
        >
          {testimonials.map((item, idx) => {
            const initial = computeCoverflowOrbit(idx, 0, radii.rx, radii.ry);
            const isSpotlight = idx === active;
            const isInteractive = hoveredIdx === idx || focusedIdx === idx;

            return (
              <article
                key={item.name}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
                style={{
                  transform: `translate3d(calc(-50% + ${initial.x.toFixed(2)}px), calc(-50% + ${initial.y.toFixed(2)}px), 0) scale(${initial.scale.toFixed(4)})`,
                  opacity: initial.opacity,
                  filter: initial.blurPx > 0.04 ? `blur(${initial.blurPx.toFixed(2)}px)` : "none",
                  zIndex: initial.zIndex,
                }}
                className={cn(
                  "izems-orbit-card absolute left-1/2 top-1/2 w-[350px] rounded-2xl border bg-surface p-7 sm:w-[400px] lg:w-[480px] lg:p-9",
                  isSpotlight || isInteractive
                    ? "border-brand-navy/12 shadow-[0_22px_50px_-14px_rgba(11,61,145,0.2)]"
                    : "border-border/80 shadow-md",
                )}
              >
                <button
                  type="button"
                  onClick={() => focusTestimonial(idx)}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(":focus-visible")) {
                      setFocusedIdx(idx);
                      focusTestimonial(idx);
                    }
                  }}
                  onBlur={() => setFocusedIdx((prev) => (prev === idx ? null : prev))}
                  aria-label={`Read testimonial from ${item.name}, ${item.company}`}
                  className="block w-full cursor-pointer rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <CardInner item={item} />
                </button>
              </article>
            );
          })}
        </div>

        {/* ============================================================
            MOBILE (<md): Original Card Concept with Calm Clockwise Rotation
           ============================================================ */}
        <div className="mt-10 md:hidden">
          <div
            onTouchStart={onMobileTouchStart}
            onTouchEnd={onMobileTouchEnd}
            onTouchCancel={onMobileTouchCancel}
            aria-label={`Customer testimonial ${active + 1} of ${COUNT} from ${current.name}. Swipe left or right to read other customer quotes.`}
            aria-live="off"
            className="touch-pan-y relative overflow-hidden rounded-2xl border border-brand-navy/10 bg-surface p-6 shadow-[0_18px_40px_-14px_rgba(11,61,145,0.16)] sm:p-8"
          >
            <AnimatePresence
              mode="popLayout"
              custom={{ dir: direction, reduced: prefersReducedMotion }}
              initial={false}
            >
              <motion.article
                key={active}
                custom={{ dir: direction, reduced: prefersReducedMotion }}
                variants={MOBILE_CARD_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={
                  prefersReducedMotion
                    ? { duration: 0.15, ease: "easeOut" }
                    : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
                }
              >
                <CardInner item={current} ringRef={mobileRingCircleRef} />
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function CardInner({
  item,
  ringRef,
}: {
  item: Testimonial;
  ringRef?: React.RefObject<SVGCircleElement | null>;
}) {
  return (
    <figure className="flex h-full flex-col justify-between">
      {/* Top row: #eef4fc quote badge + 5 gold stars */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-[#eef4fc] text-brand-steel">
          {ringRef && (
            <svg
              aria-hidden="true"
              viewBox="0 0 48 48"
              className="pointer-events-none absolute inset-0 size-full -rotate-90"
            >
              <circle
                cx="24"
                cy="24"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="2"
              />
              <circle
                ref={ringRef}
                cx="24"
                cy="24"
                r={RING_RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE}
              />
            </svg>
          )}
          <Quote className="relative z-10 size-5" aria-hidden />
        </div>

        <div className="flex gap-1" role="img" aria-label={`${item.rating} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, s) => (
            <Star
              key={s}
              aria-hidden
              className={cn(
                "size-4",
                s < item.rating ? "fill-gold text-gold" : "text-alloy/55",
              )}
            />
          ))}
        </div>
      </div>

      {/* Quote body */}
      <blockquote className="my-6 text-base leading-[1.68] text-ink/85 sm:my-7 sm:text-[1.06rem]">
        “{item.text}”
      </blockquote>

      {/* Author row */}
      <figcaption className="flex items-center gap-3.5 border-t border-border/75 pt-5">
        <div
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand font-display text-sm font-bold tracking-tight text-white shadow-xs"
        >
          {getInitials(item.name)}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate font-display text-base font-bold text-brand">
              {item.name}
            </span>
            <BadgeCheck className="size-4 shrink-0 text-brand-steel" aria-hidden />
          </div>
          <p className="truncate text-sm text-foreground/80">
            {item.role}, {item.company}
          </p>
          <p className="truncate text-xs text-muted-foreground">{item.city}, Nigeria</p>
        </div>
      </figcaption>
    </figure>
  );
}
