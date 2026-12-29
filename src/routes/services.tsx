import { useEffect, useId, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { createScope, createTimeline } from "animejs";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardCheck,
  Factory,
  FileSpreadsheet,
  Truck,
} from "lucide-react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { PageHeaderBand } from "@/components/site/PageHeaderBand";
import { RiveInteractiveGraphic } from "@/components/site/RiveInteractiveGraphic";
import { AnimatedButton } from "@/components/ui/animated-button";
import { LineHoverLink } from "@/components/ui/line-hover-link";
import { claims, resolveClaim } from "@/lib/company-claims";
import { industryVisuals } from "@/lib/home-media";
import { getSiteSettingsFromMatches } from "@/lib/site-config";
import { industries } from "@/lib/site-content";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/services")({
  head: ({ matches }) => {
    const settings = getSiteSettingsFromMatches(matches);
    const title = `Services | ${settings.name}`;
    const description =
      "Specification review, material sourcing, commercial quotations and project delivery support for steel and industrial building materials.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
      ],
    };
  },
  component: ServicesPage,
});

type ProfileId = "ibeam" | "hollow" | "pipe";

const PROFILES: Record<
  ProfileId,
  {
    label: string;
    query: string;
    summary: string;
    applications: string;
  }
> = {
  ibeam: {
    label: "H-Beams & Structural",
    query: "beam",
    summary: "Load-bearing universal beams, I-sections and channels for structural frames.",
    applications: "Warehouses, multi-storey spans, gantries and industrial steelwork.",
  },
  hollow: {
    label: "Square & Rectangular Tubes",
    query: "pipe",
    summary: "Uniform wall hollow sections ready for structural fabrication and trusses.",
    applications: "Fabrication workshops, roofing frames, gates, racks and enclosures.",
  },
  pipe: {
    label: "Round & Galvanized Pipes",
    query: "pipe",
    summary: "Seamless, ERW and galvanized pipe lines sized for engineering and utility work.",
    applications: "Pipeline runs, structural columns, civil utilities and plant lines.",
  },
};

function ServicesPage() {
  const workflowRef = useRef<HTMLElement>(null);
  const stageTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const prevFractionRef = useRef(0);
  const [activeStage, setActiveStage] = useState(0);
  const [profile, setProfile] = useState<ProfileId>("ibeam");
  const tabId = useId();

  const quality = resolveClaim(claims.quality);
  const sourcing = resolveClaim(claims.sourcing);
  const pricing = resolveClaim(claims.pricing);
  const delivery = resolveClaim(claims.delivery);

  const stages = [
    {
      num: "01",
      title: quality?.title || "Specification Review",
      text: quality?.text || "Send the grades, sizes and tolerances required for your build.",
      detail:
        "Submit nominal sizes, thickness, steel grades or engineering drawings. Our desk checks technical compatibility before pricing is released.",
      icon: ClipboardCheck,
      ctaLabel: "Browse product specs",
      to: "/products" as const,
    },
    {
      num: "02",
      title: sourcing?.title || "Material Sourcing",
      text: sourcing?.text || "Stock allocation and sourcing matched to your exact grade.",
      detail:
        "Active warehouse stock and direct supply relationships allow structural sections, plates, rods and pipes to be consolidated on one order.",
      icon: Factory,
      ctaLabel: "Inspect product lines",
      to: "/products" as const,
    },
    {
      num: "03",
      title: pricing?.title || "Commercial Quotation",
      text: pricing?.text || "Clear unit rates and volume availability across itemised lists.",
      detail:
        "Submit single-item requests or multi-line project schedules through our quotation desk for timely pricing and dispatch readiness.",
      icon: FileSpreadsheet,
      ctaLabel: "Open Quotation Desk",
      to: "/quote" as const,
    },
    {
      num: "04",
      title: delivery?.title || "Delivery Coordination",
      text: delivery?.text || "Planned haulage coordinated to match site access and timelines.",
      detail:
        "Share your destination and target delivery dates so loading and dispatch can be scheduled cleanly with your site team.",
      icon: Truck,
      ctaLabel: "Coordinate delivery",
      to: "/contact" as const,
    },
  ];

  // Restrained Anime.js conduit trace animating smoothly between stage fractions
  useEffect(() => {
    const nextFraction = (activeStage + 1) / stages.length;
    const fromFraction = prevFractionRef.current;
    prevFractionRef.current = nextFraction;

    const root = workflowRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scope = createScope({ root });
    scope.add(() => {
      const tl = createTimeline({ defaults: { duration: 420, ease: "outExpo" } });
      tl.add('[data-conduit="bar"]', {
        scaleX: [fromFraction, nextFraction],
      });
    });

    return () => scope.revert();
  }, [activeStage, stages.length]);

  function onStageKeyDown(e: React.KeyboardEvent, idx: number) {
    const last = stages.length - 1;
    let target = idx;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") target = idx === last ? 0 : idx + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") target = idx === 0 ? last : idx - 1;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = last;
    else return;
    e.preventDefault();
    setActiveStage(target);
    stageTabRefs.current[target]?.focus();
  }

  const currentStage = stages[activeStage];
  const currentProfile = PROFILES[profile];

  return (
    <PublicPageShell>
      <PageHeaderBand
        surface="cobalt"
        crumbs={[{ label: "Home", to: "/" }, { label: "Services" }]}
        eyebrow="Commercial Supply Services"
        title="Coordinated steel procurement from specification to dispatch"
        description="Structured sourcing, quotation verification and site delivery coordination tailored for Nigerian contractors, engineers and workshops."
        rightSlot={
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <AnimatedButton asChild variant="brand" size="lg" className="h-11 rounded-sm px-6">
              <Link to="/quote">
                <span>Request a Quote</span>
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </AnimatedButton>
            <Link
              to="/products"
              className="inline-flex h-11 items-center justify-center rounded-sm border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sky"
            >
              Product Catalogue
            </Link>
          </div>
        }
      />

      {/* Interactive 4-Stage Material Supply Conduit */}
      <section
        ref={workflowRef}
        aria-labelledby="workflow-heading"
        className="border-b border-border bg-surface py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-steel">
                Operational Sequence
              </p>
              <h2
                id="workflow-heading"
                className="mt-2 font-display text-[clamp(1.75rem,3vw,2.65rem)] font-extrabold tracking-tight text-ink"
              >
                Four stages of commercial order execution
              </h2>
            </div>
            <p className="font-mono text-xs tabular-nums text-muted-foreground">
              Stage {currentStage.num} / 0{stages.length}
            </p>
          </div>

          {/* Progress Rail */}
          <div aria-hidden="true" className="mt-6 h-[3px] w-full overflow-hidden bg-surface-sunken">
            <div
              data-conduit="bar"
              style={{ transform: `scaleX(${(activeStage + 1) / stages.length})` }}
              className="h-full w-full origin-left bg-brand"
            />
          </div>

          <div
            role="tablist"
            aria-label="Supply workflow stages"
            className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            {stages.map((s, idx) => {
              const Icon = s.icon;
              const selected = idx === activeStage;
              return (
                <button
                  key={s.num}
                  ref={(el) => {
                    stageTabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${tabId}-stage-${idx}`}
                  aria-selected={selected}
                  aria-controls={`${tabId}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveStage(idx)}
                  onKeyDown={(e) => onStageKeyDown(e, idx)}
                  className={cn(
                    "group flex cursor-pointer flex-col items-start rounded-sm border p-5 text-left transition-[border-color,background-color] duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected
                      ? "border-brand bg-brand text-white"
                      : "border-border bg-surface-sunken/50 text-ink hover:border-brand-steel hover:bg-surface",
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={cn(
                        "font-mono text-xs font-semibold tabular-nums",
                        selected ? "text-brand-sky" : "text-brand-steel",
                      )}
                    >
                      {s.num}
                    </span>
                    <Icon
                      className={cn("size-4", selected ? "text-brand-sky" : "text-brand")}
                      aria-hidden
                    />
                  </div>
                  <p className="mt-3 font-display text-base font-bold">{s.title}</p>
                  <p
                    className={cn(
                      "mt-1 text-xs leading-relaxed",
                      selected ? "text-white/80" : "text-muted-foreground",
                    )}
                  >
                    {s.text}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Stage Readout */}
          <div
            id={`${tabId}-panel`}
            role="tabpanel"
            aria-labelledby={`${tabId}-stage-${activeStage}`}
            className="mt-6 rounded-sm border border-border bg-surface-sunken p-6 sm:p-8"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentStage.num}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center"
              >
                <div className="max-w-2xl">
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.06em] text-brand">
                    Step {currentStage.num} · {currentStage.title}
                  </p>
                  <p className="mt-2 font-display text-xl font-bold text-ink sm:text-2xl">
                    {currentStage.detail}
                  </p>
                </div>
                <AnimatedButton asChild variant="brand" size="lg" className="h-11 shrink-0 rounded-sm px-6">
                  <Link to={currentStage.to}>
                    <span>{currentStage.ctaLabel}</span>
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </AnimatedButton>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Interactive Steel Section Schematic (Rive-compatible slot + Crisp Vector Cross-Section) */}
      <section
        aria-labelledby="schematic-heading"
        className="izems-chromatic-mist border-b border-border py-16 sm:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-steel">
                Profile Inspection
              </p>
              <h2
                id="schematic-heading"
                className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink"
              >
                Select a structural steel profile to inspect supply fit
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                Verify section geometry and common engineering applications before requesting your
                quotation.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {(Object.keys(PROFILES) as ProfileId[]).map((key) => {
                  const active = profile === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setProfile(key)}
                      className={cn(
                        "min-h-10 cursor-pointer rounded-sm border px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm",
                        active
                          ? "border-brand bg-brand text-white"
                          : "border-border bg-surface text-ink hover:border-brand-steel",
                      )}
                    >
                      {PROFILES[key].label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 rounded-sm border border-border bg-surface p-6">
                <h3 className="font-display text-lg font-bold text-ink">{currentProfile.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {currentProfile.summary}
                </p>
                <p className="mt-3 border-t border-border pt-3 text-xs font-medium text-ink">
                  Typical applications: <span className="font-normal text-muted-foreground">{currentProfile.applications}</span>
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-5">
                  <LineHoverLink
                    to="/products"
                    search={{ q: currentProfile.query }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand"
                  >
                    <span>Browse matching stock</span>
                    <ArrowUpRight className="size-4" aria-hidden />
                  </LineHoverLink>
                  <LineHoverLink
                    to="/quote"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink"
                  >
                    <span>Quote this section</span>
                    <ArrowRight className="size-4" aria-hidden />
                  </LineHoverLink>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <RiveInteractiveGraphic
                label={`Architectural cross-section schematic for ${currentProfile.label}`}
                className="rounded-sm border border-border bg-brand-navy-darkest p-6 text-white shadow-sm sm:p-10"
                fallback={
                  <div className="flex flex-col items-center justify-center">
                    <div className="flex w-full items-center justify-between border-b border-white/15 pb-3 font-mono text-[11px] uppercase tracking-[0.08em] text-brand-sky">
                      <span>SECTION DATUM · {profile.toUpperCase()}</span>
                      <span>STEEL PROFILE</span>
                    </div>
                    <svg
                      viewBox="0 0 320 220"
                      className="my-6 h-52 w-full max-w-[320px] text-brand-sky"
                      fill="none"
                      aria-hidden="true"
                    >
                      <defs>
                        <pattern id="grid-svc" width="20" height="20" patternUnits="userSpaceOnUse">
                          <path d="M 20 0 L 0 0 0 20" stroke="white" strokeOpacity="0.06" strokeWidth="1" />
                        </pattern>
                      </defs>
                      <rect width="320" height="220" fill="url(#grid-svc)" />
                      {profile === "ibeam" && (
                        <g stroke="currentColor" strokeWidth="2.5">
                          <path
                            d="M85 42H235V66H174V154H235V178H85V154H146V66H85V42Z"
                            fill="currentColor"
                            fillOpacity="0.14"
                          />
                          <line x1="65" y1="42" x2="65" y2="178" stroke="white" strokeOpacity="0.35" strokeDasharray="4 4" strokeWidth="1.2" />
                          <line x1="85" y1="196" x2="235" y2="196" stroke="white" strokeOpacity="0.35" strokeDasharray="4 4" strokeWidth="1.2" />
                        </g>
                      )}
                      {profile === "hollow" && (
                        <g stroke="currentColor" strokeWidth="2.5">
                          <rect x="85" y="42" width="150" height="136" rx="6" fill="currentColor" fillOpacity="0.14" />
                          <rect x="111" y="68" width="98" height="84" rx="2" fill="var(--brand-navy-darkest)" />
                          <line x1="85" y1="196" x2="235" y2="196" stroke="white" strokeOpacity="0.35" strokeDasharray="4 4" strokeWidth="1.2" />
                        </g>
                      )}
                      {profile === "pipe" && (
                        <g stroke="currentColor" strokeWidth="2.5">
                          <circle cx="160" cy="110" r="68" fill="currentColor" fillOpacity="0.14" />
                          <circle cx="160" cy="110" r="48" fill="var(--brand-navy-darkest)" />
                          <line x1="92" y1="110" x2="228" y2="110" stroke="white" strokeOpacity="0.35" strokeDasharray="4 4" strokeWidth="1.2" />
                        </g>
                      )}
                    </svg>
                    <p className="text-center text-xs text-white/70">
                      Exact section thickness, wall gauge and mill finish confirmed per quotation.
                    </p>
                  </div>
                }
              />
            </div>
          </div>
        </div>
      </section>

      {/* Industry Supply Matrix */}
      <section aria-labelledby="sectors-heading" className="bg-surface py-16 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 2xl:max-w-[1520px] 2xl:px-12">
          <div className="border-b border-border pb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-brand-steel">
              Sector Coverage
            </p>
            <h2
              id="sectors-heading"
              className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold tracking-tight text-ink"
            >
              Materials aligned to Nigerian industrial sectors
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind) => {
              const vis = industryVisuals[ind.id];
              return (
                <div
                  key={ind.id}
                  className="flex flex-col justify-between rounded-sm border border-border bg-surface p-6 transition-colors hover:border-brand-steel"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink">{ind.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{ind.text}</p>
                  </div>
                  {vis && (
                    <div className="mt-5 border-t border-border pt-4">
                      <Link
                        to="/products"
                        search={{ q: vis.rangeQuery }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                      >
                        <span>Browse {vis.rangeLabel}</span>
                        <ArrowRight className="size-3.5" aria-hidden />
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
