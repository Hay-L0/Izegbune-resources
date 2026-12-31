import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BadgeCheck, Quote, Star } from "lucide-react";
import { Autoplay, EffectCards } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import "swiper/css/effect-cards";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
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

// EffectCards with loop + rotate uses loopAdditionalSlides = 3, requiring >= 9 slides (1 + 4 * 2).
const mobileSlides = [...testimonials, ...testimonials];

const COUNT = testimonials.length;
const STEP_RAD = (Math.PI * 2) / COUNT;
const DESKTOP_HOLD_MS = 28000;
const MOBILE_AUTOPLAY_MS = 8000;
const TRANSITION_MS = 1200;

const DEFAULT_RX = 300;
const DEFAULT_RY = 16;

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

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

function computeDesktopOrbitRadii(width: number): { rx: number; ry: number } {
  return {
    rx: Math.round(Math.max(190, Math.min(310, width * 0.22))),
    ry: Math.round(Math.max(10, Math.min(18, width * 0.014))),
  };
}

function roundCss(n: number, decimals: number): number {
  const value = Number(n.toFixed(decimals));
  return value === 0 ? 0 : value;
}

function formatCalcPx(px: number): string {
  const rounded = roundCss(px, 2);
  return rounded < 0 ? `calc(-50% - ${Math.abs(rounded)}px)` : `calc(-50% + ${rounded}px)`;
}

function formatCardTransform(x: number, y: number, scale: number): string {
  return `translate3d(${formatCalcPx(x)}, ${formatCalcPx(y)}, 0px) scale(${roundCss(scale, 4)})`;
}

/**
 * Computes continuous clockwise straightened-arc 3D depth metrics for the desktop coverflow showcase:
 * - The front card sits cleanly elevated in front on top (`scale = 1`, `opacity = 1`, `zIndex = 40`).
 * - Adjacent left/right cards peek slightly behind the edges so visitors can hover/select them.
 * - Rear cards stay tucked smoothly behind the front card instead of floating above it, fading out softly
 *   as they complete the clockwise loop behind the deck.
 */
function computeCoverflowOrbit(index: number, orbitAngle: number, rx: number, ry: number) {
  const theta = orbitAngle - index * STEP_RAD;
  const x = -rx * Math.sin(theta);
  const y = ry * Math.cos(theta);
  const frontness = (1 + Math.cos(theta)) / 2; // 1 = front spotlight, 0 = far back
  const eased = frontness * frontness * (3 - 2 * frontness);
  const scale = 0.68 + 0.32 * (frontness * frontness);
  const visibility = Math.max(0, (frontness - 0.45) / 0.55);
  const opacity = roundCss(Math.pow(visibility, 1.35), 3);
  const blurFactor = Math.max(0, 1 - eased * 1.15);
  const blurPx = roundCss(blurFactor * blurFactor * 1.4, 2);
  const zIndex = Math.round(10 + 30 * eased);
  return { x, y, frontness, scale, opacity, blurPx, zIndex };
}

/**
 * Customer Testimonials (`#testimonials`):
 * - Mobile (`< 768px`): Swiper JS EffectCards stacked deck with 8s auto-play & swipe gestures, zero dots/buttons.
 * - Desktop (`>= 768px`): Elevated clockwise coverflow where back cards stay tucked behind the front card,
 *   rotating slowly and stopping cleanly on whichever card the visitor hovers over.
 */
export function Testimonials() {
  const settings = useSiteSettings();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const mobileSwiperRef = useRef<SwiperInstance | null>(null);

  const orbitAngleRef = useRef(0);
  const radiiRef = useRef({ rx: DEFAULT_RX, ry: DEFAULT_RY });
  const activeIdxRef = useRef(0);
  const hoveredCardIdxRef = useRef<number | null>(null);
  const holdElapsedRef = useRef(0);
  const inViewRef = useRef(true);
  const isStageVisibleRef = useRef(false);
  const isMouseOverStageRef = useRef(false);
  const isPointerDownStageRef = useRef(false);
  const didDragRef = useRef(false);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const transitionRef = useRef<{
    from: number;
    to: number;
    elapsedMs: number;
    durationMs: number;
    isManual: boolean;
  } | null>(null);

  const applyPositions = useCallback((angle: number) => {
    const { rx, ry } = radiiRef.current;
    let bestIdx = 0;
    let bestFrontness = -1;

    const metrics = testimonials.map((_, i) => {
      const m = computeCoverflowOrbit(i, angle, rx, ry);
      if (m.frontness > bestFrontness) {
        bestFrontness = m.frontness;
        bestIdx = i;
      }
      return m;
    });

    activeIdxRef.current = bestIdx;

    for (let i = 0; i < COUNT; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const m = metrics[i];
      const isVisible = m.opacity >= 0.3;
      const isFront = i === bestIdx;

      el.style.transform = formatCardTransform(m.x, m.y, m.scale);
      el.style.opacity = String(m.opacity);
      el.style.filter = m.blurPx > 0.1 ? `blur(${m.blurPx}px)` : "";
      el.style.zIndex = String(m.zIndex);
      el.style.pointerEvents = isVisible ? "auto" : "none";
      el.style.cursor = !isVisible || isFront ? "default" : "pointer";
      el.dataset.spotlight = isFront ? "true" : "false";
      if (isVisible) {
        el.removeAttribute("aria-hidden");
      } else {
        el.setAttribute("aria-hidden", "true");
      }
    }
  }, []);

  const goToSlide = useCallback(
    (targetIdx: number) => {
      const normalizedIdx = ((targetIdx % COUNT) + COUNT) % COUNT;
      const targetAngle = normalizedIdx * STEP_RAD;
      holdElapsedRef.current = 0;

      if (prefersReducedMotion) {
        orbitAngleRef.current = targetAngle;
        transitionRef.current = null;
        applyPositions(targetAngle);
        return;
      }

      const delta = normalizeSignedAngle(targetAngle - orbitAngleRef.current);
      if (Math.abs(delta) < 0.01) {
        return;
      }

      transitionRef.current = {
        from: orbitAngleRef.current,
        to: orbitAngleRef.current + delta,
        elapsedMs: 0,
        durationMs: TRANSITION_MS,
        isManual: true,
      };
    },
    [applyPositions, prefersReducedMotion],
  );

  const stepBy = useCallback(
    (deltaSlides: number) => {
      const baseSlot = Math.round(orbitAngleRef.current / STEP_RAD);
      const targetAngle = (baseSlot + deltaSlides) * STEP_RAD;
      holdElapsedRef.current = 0;

      if (prefersReducedMotion) {
        orbitAngleRef.current = targetAngle;
        transitionRef.current = null;
        applyPositions(targetAngle);
        return;
      }

      const delta = normalizeSignedAngle(targetAngle - orbitAngleRef.current);
      transitionRef.current = {
        from: orbitAngleRef.current,
        to: orbitAngleRef.current + (Math.abs(delta) < 0.002 ? deltaSlides * STEP_RAD : delta),
        elapsedMs: 0,
        durationMs: TRANSITION_MS,
        isManual: true,
      };
    },
    [applyPositions, prefersReducedMotion],
  );

  const handleCardPointerEnter = useCallback(
    (idx: number) => {
      hoveredCardIdxRef.current = idx;
      if (idx !== activeIdxRef.current) {
        goToSlide(idx);
      }
    },
    [goToSlide],
  );

  const handleCardPointerLeave = useCallback((idx: number) => {
    if (hoveredCardIdxRef.current === idx) {
      hoveredCardIdxRef.current = null;
    }
  }, []);

  const handleCardClick = useCallback(
    (idx: number) => {
      if (didDragRef.current) {
        didDragRef.current = false;
        return;
      }
      if (idx !== activeIdxRef.current) {
        goToSlide(idx);
      }
    },
    [goToSlide],
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Pause mobile Swiper autoplay whenever viewport is desktop (>= 768px) or reduced-motion is active.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const syncMobileAutoplay = () => {
      const swiper = mobileSwiperRef.current;
      if (!swiper || !swiper.autoplay) return;
      if (prefersReducedMotion || mq.matches) {
        swiper.autoplay.stop();
      } else {
        swiper.update();
        swiper.autoplay.start();
      }
    };
    syncMobileAutoplay();
    mq.addEventListener("change", syncMobileAutoplay);
    return () => mq.removeEventListener("change", syncMobileAutoplay);
  }, [prefersReducedMotion]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) inViewRef.current = entry.isIntersecting;
      },
      { rootMargin: "160px 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Desktop stage sizing: track visibility & width changes without reacting to mobile address-bar resizes.
  useIsomorphicLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let lastWidth = -1;
    const measure = () => {
      const width = stage.clientWidth;
      isStageVisibleRef.current = width > 0;
      if (width <= 0 || width === lastWidth) return;
      lastWidth = width;
      radiiRef.current = computeDesktopOrbitRadii(width);
      applyPositions(orbitAngleRef.current);
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [applyPositions]);

  useIsomorphicLayoutEffect(() => {
    if (isStageVisibleRef.current) {
      applyPositions(orbitAngleRef.current);
    }
  }, [applyPositions, settings.shortName]);

  // Desktop compositor-driven rotation loop: never writes DOM styles while cards stand still or when hidden on mobile.
  useEffect(() => {
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dtMs = Math.min(now - lastTime, 100);
      lastTime = now;

      if (isStageVisibleRef.current) {
        const paused =
          hoveredCardIdxRef.current !== null ||
          isMouseOverStageRef.current ||
          isPointerDownStageRef.current;
        const activeTransition = transitionRef.current;

        if (activeTransition !== null) {
          if (activeTransition.isManual || !paused) {
            activeTransition.elapsedMs += dtMs;
            const progress = Math.min(1, activeTransition.elapsedMs / activeTransition.durationMs);
            const eased = easeInOutCubic(progress);
            orbitAngleRef.current =
              activeTransition.from + (activeTransition.to - activeTransition.from) * eased;

            if (progress >= 1) {
              orbitAngleRef.current = activeTransition.to;
              transitionRef.current = null;
              holdElapsedRef.current = 0;
            }

            applyPositions(orbitAngleRef.current);
          }
        } else if (inViewRef.current && !paused) {
          holdElapsedRef.current += dtMs;
          if (holdElapsedRef.current >= DESKTOP_HOLD_MS) {
            holdElapsedRef.current = 0;
            const currentSlot = Math.round(orbitAngleRef.current / STEP_RAD);
            transitionRef.current = {
              from: orbitAngleRef.current,
              to: (currentSlot + 1) * STEP_RAD,
              elapsedMs: 0,
              durationMs: TRANSITION_MS,
              isManual: false,
            };
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [applyPositions, prefersReducedMotion]);

  function onStagePointerEnter(e: React.PointerEvent) {
    if (e.pointerType === "mouse") {
      isMouseOverStageRef.current = true;
    }
  }

  function onStagePointerLeave(e: React.PointerEvent) {
    if (e.pointerType === "mouse") {
      isMouseOverStageRef.current = false;
      hoveredCardIdxRef.current = null;
    }
    isPointerDownStageRef.current = false;
    pointerStartRef.current = null;
  }

  function onStagePointerDown(e: React.PointerEvent) {
    isPointerDownStageRef.current = true;
    didDragRef.current = false;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
  }

  function onStagePointerUp(e: React.PointerEvent) {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    isPointerDownStageRef.current = false;

    if (start) {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.hypot(dx, dy) > 8) {
        didDragRef.current = true;
      }
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        stepBy(dx < 0 ? 1 : -1);
      }
    }
  }

  function onStagePointerCancel() {
    isPointerDownStageRef.current = false;
    didDragRef.current = false;
    pointerStartRef.current = null;
  }

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      aria-labelledby="testimonials-heading"
      aria-roledescription="carousel"
      className="izems-public izems-testimonials relative overflow-hidden border-b border-border py-16 sm:py-24 lg:py-28"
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
            Contractors, engineers and traders rely on {settings.shortName} for genuine steel, fair
            pricing and dependable delivery.
          </p>
        </div>

        {/* ============================================================
            1. MOBILE SWIPER EFFECT CARDS (< 768px)
           ============================================================ */}
        <div className="mt-10 md:hidden">
          <Swiper
            onSwiper={(swiper) => {
              mobileSwiperRef.current = swiper;
              if (
                prefersReducedMotion ||
                (typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches)
              ) {
                swiper.autoplay?.stop();
              }
            }}
            effect="cards"
            grabCursor
            loop
            observer
            observeParents
            watchSlidesProgress
            speed={550}
            modules={[EffectCards, Autoplay]}
            cardsEffect={{
              slideShadows: true,
              perSlideOffset: 8,
              perSlideRotate: 2,
              rotate: true,
            }}
            autoplay={
              prefersReducedMotion
                ? false
                : {
                    delay: MOBILE_AUTOPLAY_MS,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                  }
            }
            className="izems-mobile-cards mx-auto w-[268px] max-w-[calc(100vw-5.5rem)] sm:w-[320px]"
            aria-label="Customer testimonials card stack. Swipe left or right to browse."
          >
            {mobileSlides.map((item, idx) => (
              <SwiperSlide
                key={`${item.name}-${idx}`}
                className="rounded-2xl border border-border/80 bg-surface p-5 sm:p-6"
              >
                <div className="flex h-full min-h-[308px] flex-col justify-between sm:min-h-[320px]">
                  <CardInner item={item} brandName={settings.shortName} compact />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* ============================================================
            2. DESKTOP ELEVATED COVERFLOW (>= 768px)
           ============================================================ */}
        <div
          ref={stageRef}
          onPointerEnter={onStagePointerEnter}
          onPointerLeave={onStagePointerLeave}
          onPointerDown={onStagePointerDown}
          onPointerUp={onStagePointerUp}
          onPointerCancel={onStagePointerCancel}
          className="touch-pan-y relative mx-auto mt-10 hidden h-[420px] w-full max-w-[1320px] select-none md:block lg:mt-12 lg:h-[450px]"
          aria-label="Customer testimonials. Hover a card to focus and pause, swipe left or right to rotate."
          aria-live="off"
        >
          <OrbitCards
            cardRefs={cardRefs}
            brandName={settings.shortName}
            onCardPointerEnter={handleCardPointerEnter}
            onCardPointerLeave={handleCardPointerLeave}
            onCardClick={handleCardClick}
          />
        </div>
      </div>
    </section>
  );
}

const OrbitCards = memo(function OrbitCards({
  cardRefs,
  brandName,
  onCardPointerEnter,
  onCardPointerLeave,
  onCardClick,
}: {
  cardRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  brandName: string;
  onCardPointerEnter: (idx: number) => void;
  onCardPointerLeave: (idx: number) => void;
  onCardClick: (idx: number) => void;
}) {
  return (
    <>
      {testimonials.map((item, idx) => {
        const initial = computeCoverflowOrbit(idx, 0, DEFAULT_RX, DEFAULT_RY);
        const isVisible = initial.opacity >= 0.3;

        return (
          <article
            key={item.name}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            data-spotlight={idx === 0 ? "true" : "false"}
            aria-hidden={isVisible ? undefined : true}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") {
                onCardPointerEnter(idx);
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") {
                onCardPointerLeave(idx);
              }
            }}
            onClick={() => onCardClick(idx)}
            style={{
              transform: formatCardTransform(initial.x, initial.y, initial.scale),
              opacity: initial.opacity,
              filter: initial.blurPx > 0.1 ? `blur(${initial.blurPx}px)` : undefined,
              zIndex: initial.zIndex,
              pointerEvents: isVisible ? "auto" : "none",
              cursor: !isVisible || idx === 0 ? "default" : "pointer",
            }}
            className="izems-orbit-card absolute left-1/2 top-1/2 rounded-2xl border bg-surface md:w-[400px] md:p-7 lg:w-[540px] lg:p-9 xl:w-[560px]"
          >
            <CardInner item={item} brandName={brandName} />
          </article>
        );
      })}
    </>
  );
});

function CardInner({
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
      {/* Top row: #eef4fc quote badge + 5 gold stars */}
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

      {/* Quote body */}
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

      {/* Author row */}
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
