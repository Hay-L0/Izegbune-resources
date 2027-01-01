import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { TestimonialCardBody, testimonials } from "./testimonial-data";

const COUNT = testimonials.length;
const STEP_RAD = (Math.PI * 2) / COUNT;
const DESKTOP_HOLD_MS = 8000;
const AUTO_TRANSITION_MS = 950;
const INTERACTIVE_TRANSITION_MS = 720;

const DEFAULT_RX = 300;
const DEFAULT_RY = 16;

function roundCss(n: number, decimals: number): number {
  const value = Number(n.toFixed(decimals));
  return value === 0 ? 0 : value;
}

function formatCalcPx(px: number): string {
  const rounded = roundCss(px, 2);
  return rounded < 0 ? `calc(-50% - ${Math.abs(rounded)}px)` : `calc(-50% + ${rounded}px)`;
}

export function formatCardTransform(x: number, y: number, scale: number): string {
  return `translate3d(${formatCalcPx(x)}, ${formatCalcPx(y)}, 0px) scale(${roundCss(scale, 4)})`;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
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

/**
 * Computes elevated clockwise straightened-arc metrics for the desktop coverflow:
 * - Front spotlight card sits elevated on top (`scale = 1`, `opacity = 1`, `zIndex = 40`).
 * - Immediate side cards peek softly behind left/right edges so visitors can click to inspect.
 * - Rear cards stay tucked smoothly behind the front card and fade cleanly to `opacity = 0`.
 */
export function computeCoverflowOrbit(index: number, orbitAngle: number, rx: number, ry: number) {
  const theta = orbitAngle - index * STEP_RAD;
  const x = -rx * Math.sin(theta);
  const y = ry * Math.cos(theta);
  const frontness = (1 + Math.cos(theta)) / 2; // 1 = front spotlight, 0 = rear
  const eased = frontness * frontness * (3 - 2 * frontness);
  const scale = 0.68 + 0.32 * (frontness * frontness);
  const visibility = Math.max(0, (frontness - 0.45) / 0.55);
  const opacity = roundCss(Math.pow(visibility, 1.35), 3);
  const zIndex = Math.round(10 + 30 * eased);
  return { x, y, frontness, scale, opacity, zIndex };
}

type TransitionState = {
  from: number;
  to: number;
  elapsedMs: number;
  durationMs: number;
  interactive: boolean;
};

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  startAngle: number;
  startSlot: number;
  mode: "pending" | "horizontal" | "vertical";
};

/**
 * Standalone Desktop Testimonials (`>= 768px`):
 * - Elevated clockwise coverflow showcase with zero Swiper dependency and zero mobile overlap.
 * - Advances smoothly every 11 seconds when visible, pausing cleanly only while hovered directly
 *   over a card (never stuck in empty space, and never triggering runaway hover-jumps mid-motion).
 * - Supports real 1:1 mouse/touch horizontal swipe tracking, rapid multi-swipe stepping, and
 *   clicking peeking side cards.
 */
export function DesktopTestimonialsCarousel({
  brandName,
  prefersReducedMotion,
  sectionRef,
}: {
  brandName: string;
  prefersReducedMotion: boolean;
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  const orbitAngleRef = useRef(0);
  const targetSlotRef = useRef(0);
  const radiiRef = useRef({ rx: DEFAULT_RX, ry: DEFAULT_RY });
  const activeIdxRef = useRef(0);

  const hoveredCardIdxRef = useRef<number | null>(null);
  const holdElapsedRef = useRef(0);
  const inViewRef = useRef(true);
  const dragRef = useRef<DragState | null>(null);
  const didDragRef = useRef(false);
  const transitionRef = useRef<TransitionState | null>(null);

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
      const isInteractive = m.opacity >= 0.3;
      const isRendered = m.opacity > 0.01;
      const isFront = i === bestIdx;

      el.style.transform = formatCardTransform(m.x, m.y, m.scale);
      el.style.opacity = String(m.opacity);
      el.style.visibility = isRendered ? "visible" : "hidden";
      el.style.zIndex = String(m.zIndex);
      el.style.pointerEvents = isInteractive ? "auto" : "none";
      el.style.cursor = !isInteractive || isFront ? "default" : "pointer";
      el.dataset.spotlight = isFront ? "true" : "false";

      if (isInteractive) {
        el.removeAttribute("aria-hidden");
      } else {
        el.setAttribute("aria-hidden", "true");
      }
    }
  }, []);

  const animateToSlot = useCallback(
    (nextSlot: number, interactive: boolean) => {
      targetSlotRef.current = nextSlot;
      const targetAngle = nextSlot * STEP_RAD;
      holdElapsedRef.current = 0;

      if (prefersReducedMotion) {
        orbitAngleRef.current = targetAngle;
        transitionRef.current = null;
        applyPositions(targetAngle);
        return;
      }

      if (Math.abs(targetAngle - orbitAngleRef.current) < 0.002) {
        orbitAngleRef.current = targetAngle;
        transitionRef.current = null;
        applyPositions(targetAngle);
        return;
      }

      transitionRef.current = {
        from: orbitAngleRef.current,
        to: targetAngle,
        elapsedMs: 0,
        durationMs: interactive ? INTERACTIVE_TRANSITION_MS : AUTO_TRANSITION_MS,
        interactive,
      };
    },
    [applyPositions, prefersReducedMotion],
  );

  const stepBy = useCallback(
    (deltaSlides: number, interactive = true) => {
      animateToSlot(targetSlotRef.current + deltaSlides, interactive);
    },
    [animateToSlot],
  );

  const focusCardIndex = useCallback(
    (targetIdx: number) => {
      const currentIdx = ((targetSlotRef.current % COUNT) + COUNT) % COUNT;
      let diff = targetIdx - currentIdx;
      if (diff > COUNT / 2) diff -= COUNT;
      if (diff < -COUNT / 2) diff += COUNT;
      if (diff === 0) return;
      animateToSlot(targetSlotRef.current + diff, true);
    },
    [animateToSlot],
  );

  // Track section viewport visibility so off-screen cycles don't waste frames.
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
  }, [sectionRef]);

  // Measure desktop stage width cleanly and keep card transforms aligned on resize.
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let lastWidth = -1;
    const measure = () => {
      const width = stage.clientWidth;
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
  }, [applyPositions, brandName]);

  // Smooth compositor-driven rotation loop.
  // Once a transition starts it ALWAYS finishes cleanly on a card slot so cards never freeze mid-swap.
  useEffect(() => {
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dtMs = Math.min(now - lastTime, 100);
      lastTime = now;

      const isDraggingHorizontal = dragRef.current?.mode === "horizontal";
      const activeTransition = transitionRef.current;

      if (!isDraggingHorizontal) {
        if (activeTransition !== null) {
          activeTransition.elapsedMs += dtMs;
          const progress = Math.min(1, activeTransition.elapsedMs / activeTransition.durationMs);
          const eased = activeTransition.interactive
            ? easeOutCubic(progress)
            : easeInOutCubic(progress);
          orbitAngleRef.current =
            activeTransition.from + (activeTransition.to - activeTransition.from) * eased;

          if (progress >= 1) {
            orbitAngleRef.current = activeTransition.to;
            transitionRef.current = null;
            holdElapsedRef.current = 0;
          }

          applyPositions(orbitAngleRef.current);
        } else if (inViewRef.current && hoveredCardIdxRef.current === null) {
          holdElapsedRef.current += dtMs;
          if (holdElapsedRef.current >= DESKTOP_HOLD_MS) {
            animateToSlot(targetSlotRef.current + 1, false);
          }
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [animateToSlot, applyPositions, prefersReducedMotion]);

  function onStagePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;

    if (e.pointerType !== "mouse") {
      hoveredCardIdxRef.current = null;
    }

    didDragRef.current = false;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startAngle: orbitAngleRef.current,
      startSlot: targetSlotRef.current,
      mode: "pending",
    };
  }

  function onStagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (drag.mode === "pending") {
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dx) >= Math.abs(dy)) {
        drag.mode = "horizontal";
        didDragRef.current = true;
        transitionRef.current = null;
        holdElapsedRef.current = 0;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if synthetic event target does not support pointer capture
        }
      } else {
        drag.mode = "vertical";
        return;
      }
    }

    if (drag.mode === "horizontal") {
      const pxPerSlot = Math.max(190, radiiRef.current.rx * 0.78);
      orbitAngleRef.current = drag.startAngle - (dx / pxPerSlot) * STEP_RAD;
      applyPositions(orbitAngleRef.current);
    }
  }

  function finishDrag(e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    if (drag.mode === "horizontal") {
      if (cancelled) {
        animateToSlot(drag.startSlot, true);
      } else {
        const dx = e.clientX - drag.startX;
        const floatSlot = orbitAngleRef.current / STEP_RAD;
        let nextSlot: number;
        if (dx < -28) {
          nextSlot = Math.max(drag.startSlot + 1, Math.round(floatSlot));
        } else if (dx > 28) {
          nextSlot = Math.min(drag.startSlot - 1, Math.round(floatSlot));
        } else {
          nextSlot = Math.round(floatSlot);
        }
        animateToSlot(nextSlot, true);
      }

      // Clear drag guard right after click event dispatch so subsequent clicks work normally.
      setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    } else {
      didDragRef.current = false;
    }
  }

  function onStageKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1, true);
    }
  }

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      onKeyDown={onStageKeyDown}
      onPointerDown={onStagePointerDown}
      onPointerMove={onStagePointerMove}
      onPointerUp={(e) => finishDrag(e, false)}
      onPointerCancel={(e) => finishDrag(e, true)}
      className="touch-pan-y relative mx-auto mt-10 h-[420px] w-full max-w-[1320px] select-none rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-steel lg:mt-12 lg:h-[450px]"
      aria-label="Customer testimonials. Hover a card to pause, swipe or use arrow keys to browse."
      aria-live="off"
    >
      {testimonials.map((item, idx) => {
        const initial = computeCoverflowOrbit(idx, 0, DEFAULT_RX, DEFAULT_RY);
        const isInteractive = initial.opacity >= 0.3;
        const isRendered = initial.opacity > 0.01;

        return (
          <article
            key={item.name}
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            data-spotlight={idx === 0 ? "true" : "false"}
            aria-hidden={isInteractive ? undefined : true}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse" && dragRef.current?.mode !== "horizontal") {
                hoveredCardIdxRef.current = idx;
              }
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse" && hoveredCardIdxRef.current === idx) {
                hoveredCardIdxRef.current = null;
              }
            }}
            onClick={() => {
              if (didDragRef.current) return;
              focusCardIndex(idx);
            }}
            style={{
              transform: formatCardTransform(initial.x, initial.y, initial.scale),
              opacity: initial.opacity,
              visibility: isRendered ? "visible" : "hidden",
              zIndex: initial.zIndex,
              pointerEvents: isInteractive ? "auto" : "none",
              cursor: !isInteractive || idx === 0 ? "default" : "pointer",
            }}
            className="izems-orbit-card absolute left-1/2 top-1/2 rounded-2xl border bg-surface md:w-[400px] md:p-7 lg:w-[540px] lg:p-9 xl:w-[560px]"
          >
            <TestimonialCardBody item={item} brandName={brandName} />
          </article>
        );
      })}
    </div>
  );
}
