import { useEffect, useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { claims, resolveClaim, type TextClaim } from "@/lib/company-claims";
import { ChromaticBeamEmblem } from "@/components/home/IndustrialGeometry";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { cn } from "@/lib/utils";

type Pillar = { title: string; text: string; detail: string };
type Step = { title: string; text: string; note: string };

function claimPillar(
  claim: TextClaim<{ title: string; text: string }>,
  detail: string,
): Pillar[] {
  const wording = resolveClaim(claim);
  return wording ? [{ title: wording.title, text: wording.text, detail }] : [];
}

const pillars: Pillar[] = [
  ...claimPillar(
    claims.quality,
    "Share dimensions, grades or drawings where available so our team confirms stock and exact availability before quoting.",
  ),
  {
    title: "Consolidated product range",
    text: "Pipes, hollow tubes, structural sections, sheets, rods and consumables sourced through one supplier.",
    detail:
      "Bundle multiple profiles onto a single quotation request rather than coordinating separate merchants for beams, pipes and flat stock.",
  },
  {
    title: "Practical product guidance",
    text: "Our team works with contractors, engineers and fabricators to match the right material to each application.",
    detail:
      "Contact us by phone, email or WhatsApp to compare available sections or check stock options ahead of procurement.",
  },
  ...claimPillar(
    claims.trackRecord,
    "Dependable repeat supply built around straightforward communication from quote to dispatch.",
  ),
];

const supplySteps: Step[] = [
  {
    title: "Project requirements",
    text: "Share your product list, quantities, specifications and timeline.",
    note: "Send category names, sizes, approximate quantities and target delivery location.",
  },
  ...(resolveClaim(claims.sourcing)
    ? [
        {
          ...resolveClaim(claims.sourcing)!,
          note: "We verify current warehouse availability and supply options against your exact specification.",
        },
      ]
    : []),
  ...(resolveClaim(claims.pricing)
    ? [
        {
          ...resolveClaim(claims.pricing)!,
          note: "Receive clear line-item pricing and availability confirmation prior to ordering.",
        },
      ]
    : []),
  ...(resolveClaim(claims.delivery)
    ? [
        {
          ...resolveClaim(claims.delivery)!,
          note: "Arrange site delivery or collection timing directly with our team once confirmed.",
        },
      ]
    : []),
];

/**
 * Value Proposition & Supply Workflow (`#why` & `#distribution`):
 * Crisp white canvas providing calm contrast after the cobalt Product Showcase.
 * - Section Introduction: GSAP ScrollTrigger draws a top datum line across and settles
 *   the commercial discipline heading into position.
 * - Band A: Bold cobalt anchor block (left) paired with expandable typographic
 *   principle rows (right, no generic card grid).
 * - Band B (`#distribution`): 4-stage interactive workflow linked to a ScrollTrigger
 *   scrubbed progression fill bar.
 */
export function WhyChoose() {
  const settings = useSiteSettings();
  const sectionRef = useRef<HTMLElement>(null);
  const [openPillar, setOpenPillar] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const baseId = useId();

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from('[data-why="intro-line"]', {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.72,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top 85%",
            once: true,
          },
        });

        gsap.from('[data-why="intro-heading"]', {
          y: 12,
          duration: 0.55,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top 85%",
            once: true,
          },
        });

        gsap.fromTo(
          '[data-why="progress-fill"]',
          { scaleX: 0.15 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "#distribution",
              start: "top 82%",
              end: "bottom 72%",
              scrub: 0.35,
            },
          },
        );
      }, root);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  const currentStep = supplySteps[activeStep] ?? supplySteps[0];

  return (
    <section
      id="why"
      ref={sectionRef}
      aria-labelledby="why-heading"
      className="izems-public border-b border-border bg-surface py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
        {/* Signature Section Introduction */}
        <div className="relative mb-10 pb-6 sm:mb-12">
          <div
            data-why="intro-heading"
            className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-xs font-semibold tracking-[0.04em] text-brand sm:text-[13px]">
                Commercial value · Why work with {settings.shortName}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                How our supply model streamlines quoting, sourcing and project scheduling.
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {String(pillars.length).padStart(2, "0")} principles · {String(supplySteps.length).padStart(2, "0")} supply stages
            </span>
          </div>
          <div aria-hidden="true" className="mt-5 h-px w-full bg-border">
            <div data-why="intro-line" className="h-[2px] w-32 bg-brand-steel sm:w-44" />
          </div>
        </div>

        {/* Band A: Asymmetric Colour-Blocked Monolith + Expandable Value Ledger */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          <div className="lg:col-span-5">
            <div className="izems-chromatic-cobalt relative overflow-hidden rounded-sm bg-brand-navy-darkest p-7 text-white shadow-md sm:p-10">
              <ChromaticBeamEmblem className="mb-6 text-brand-sky" />
              <p className="text-xs font-semibold tracking-[0.04em] text-brand-sky sm:text-[13px]">
                Why {settings.shortName}
              </p>
              <h2
                id="why-heading"
                className="mt-2.5 text-balance font-display text-[clamp(1.85rem,3vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.028em] text-white"
              >
                Built for dependable project supply.
              </h2>
              <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-white/80 sm:text-base">
                Straightforward specification checking, consolidated product sourcing and clear
                quotations from the first enquiry through dispatch.
              </p>
              <Link
                to="/"
                hash="contact"
                activeOptions={{ exact: true, includeHash: true }}
                className="group mt-7 inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-white px-6 text-sm font-bold text-ink transition-colors hover:bg-brand-sky focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
              >
                <span>Send your material list</span>
                <ArrowRight
                  className="size-4 transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </div>
          </div>

          <ol className="divide-y divide-border border-y border-border lg:col-span-7">
            {pillars.map((pillar, i) => {
              const isOpen = openPillar === i;
              const panelId = `${baseId}-pillar-${i}`;
              return (
                <li
                  key={pillar.title}
                  className={cn(
                    "transition-colors duration-[var(--duration-fast)]",
                    isOpen ? "bg-surface-sunken/70" : "bg-surface hover:bg-surface-sunken/40",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenPillar(i)}
                    className="flex w-full cursor-pointer items-start gap-4 px-4 py-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:gap-6 sm:px-6 sm:py-7"
                  >
                    <span
                      className={cn(
                        "mt-1 font-mono text-xs font-semibold tabular-nums",
                        isOpen ? "text-brand" : "text-brand-steel/70",
                      )}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {pillar.text}
                      </p>
                    </div>
                    <ChevronDown
                      className={cn(
                        "mt-1 size-5 shrink-0 text-muted-foreground transition-transform duration-200",
                        isOpen ? "rotate-180 text-brand" : "rotate-0",
                      )}
                      aria-hidden
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-border/70 px-4 pb-6 pl-12 pt-4 sm:px-6 sm:pb-7 sm:pl-16">
                          <p className="max-w-[54ch] text-sm leading-relaxed text-foreground/85 sm:text-[15px]">
                            {pillar.detail}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Band B: Continuous Supply Process Flow (#distribution) */}
        <div id="distribution" className="mt-20 border-t border-border pt-14 sm:mt-24 sm:pt-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.04em] text-brand">
                Supply process
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.9rem]">
                How supply works, from enquiry to dispatch.
              </h3>
            </div>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              Stage {String(activeStep + 1).padStart(2, "0")} / 0{supplySteps.length}
            </span>
          </div>

          {/* Scrubbed continuous gradient progression track */}
          <div
            aria-hidden="true"
            className="mt-7 hidden h-1 w-full overflow-hidden rounded-full bg-surface-sunken lg:block"
          >
            <div
              data-why="progress-fill"
              className="h-full w-full origin-left bg-gradient-to-r from-brand-navy via-brand-steel to-brand-sky"
            />
          </div>

          <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {supplySteps.map((step, i) => {
              const selected = activeStep === i;
              return (
                <li key={step.title}>
                  <button
                    type="button"
                    onClick={() => setActiveStep(i)}
                    aria-pressed={selected}
                    className={cn(
                      "flex h-full w-full cursor-pointer flex-col items-start rounded-sm border p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      selected
                        ? "border-brand-steel bg-brand text-white shadow-sm"
                        : "border-border bg-surface-sunken/60 text-ink hover:border-brand/40 hover:bg-surface-sunken",
                    )}
                  >
                    <span
                      className={cn(
                        "font-mono text-xs font-semibold tabular-nums",
                        selected ? "text-brand-sky" : "text-brand-steel",
                      )}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h4
                      className={cn(
                        "mt-3 font-display text-lg font-bold tracking-tight",
                        selected ? "text-white" : "text-ink",
                      )}
                    >
                      {step.title}
                    </h4>
                    <p
                      className={cn(
                        "mt-2 text-sm leading-relaxed",
                        selected ? "text-white/85" : "text-muted-foreground",
                      )}
                    >
                      {step.text}
                    </p>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-4 flex flex-col justify-between gap-3 rounded-sm border border-border bg-surface-sunken px-5 py-4 sm:flex-row sm:items-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={currentStep.title}
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.2 }}
                className="text-sm text-foreground/85"
              >
                <span className="mr-2 font-mono text-xs font-semibold text-brand">
                  Step {String(activeStep + 1).padStart(2, "0")}:
                </span>
                {currentStep.note}
              </motion.p>
            </AnimatePresence>

            <Link
              to="/"
              hash="contact"
              activeOptions={{ exact: true, includeHash: true }}
              className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-brand hover:text-ink"
            >
              <span>Start enquiry</span>
              <ArrowRight
                className="size-4 transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
