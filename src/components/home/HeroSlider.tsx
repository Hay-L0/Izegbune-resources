import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { createScope, createTimeline, stagger } from "animejs";
import heroPipes from "@/assets/hero-pipes.jpg";
import heroSheets from "@/assets/images/hero_steel_sheets_1798145245957.jpg";
import heroBeams from "@/assets/images/hero_structural_beams_1798145246614.jpg";
import heroBars from "@/assets/images/hero_steel_bars_1798145247707.jpg";
import { footerProductLinks, siteConfig } from "@/lib/site-config";
import { Button } from "@/components/ui/button";
import { HeroStructuralAssembly } from "@/components/home/HeroStructuralAssembly";
import { cn } from "@/lib/utils";

type RangeKey = (typeof footerProductLinks)[number]["q"];

type RangeVisual = {
  q: RangeKey;
  label: string;
  caption: string;
  image: string;
  alt: string;
  position: string;
};

const RANGE_VISUALS: readonly RangeVisual[] = [
  {
    q: "pipe",
    label: "Steel Pipes",
    caption: "Round, square & hollow pipe sections",
    image: heroPipes,
    alt: "Stacked round steel pipes and square hollow sections inside a warehouse",
    position: "center 55%",
  },
  {
    q: "sheet",
    label: "Steel Sheets & Plates",
    caption: "Flat plates, galvanized & chequered sheets",
    image: heroSheets,
    alt: "Neatly stacked galvanized steel sheets, flat plates and chequered plates on timber skids",
    position: "center 52%",
  },
  {
    q: "beam",
    label: "Structural Steel",
    caption: "H-beams, U-channels & structural sections",
    image: heroBeams,
    alt: "Parallel stacks of hot-rolled structural steel H-beams and channels inside a steel warehouse",
    position: "center 48%",
  },
  {
    q: "rod",
    label: "Rods & Bars",
    caption: "Square bars, round rods & reinforcement steel",
    image: heroBars,
    alt: "Strapped bundles of square steel bars, round rods and reinforcement rebar on racking",
    position: "center 55%",
  },
];

export function HeroSlider() {
  const heroRef = useRef<HTMLElement>(null);
  const [activeKey, setActiveKey] = useState<RangeKey>("pipe");
  const activeVisual = RANGE_VISUALS.find((item) => item.q === activeKey) ?? RANGE_VISUALS[0];

  // Structural-assembly entrance timeline (Anime.js scoped lifecycle).
  // Respects prefers-reduced-motion and simplifies motion on smaller screens.
  useEffect(() => {
    const root = heroRef.current;
    if (!root) return;

    const scope = createScope({
      root,
      mediaQueries: {
        reduceMotion: "(prefers-reduced-motion: reduce)",
        isDesktop: "(min-width: 1024px)",
      },
    }).add((self) => {
      if (self?.matches?.reduceMotion) return;
      const isDesktop = Boolean(self?.matches?.isDesktop);

      const tl = createTimeline({
        defaults: {
          ease: "outExpo",
          duration: isDesktop ? 760 : 520,
        },
      });

      // Stage 1: Structural datum frame aligns along flange & web axes
      tl.add(
        '[data-beam="flange-top"]',
        {
          scaleX: [0, 1],
          opacity: [0, 1],
          duration: 680,
        },
        0,
      )
        .add(
          '[data-beam="web-seam"]',
          {
            scaleY: [0, 1],
            opacity: [0, 1],
            duration: 720,
          },
          60,
        )
        .add(
          '[data-beam="grid-h"]',
          {
            scaleX: [0, 1],
            opacity: [0, 1],
            delay: stagger(90),
            duration: 640,
          },
          100,
        )
        .add(
          '[data-beam="grid-v"]',
          {
            scaleY: [0, 1],
            opacity: [0, 1],
            duration: 600,
          },
          140,
        )
        .add(
          '[data-beam="flange-mid"]',
          {
            scaleX: [0, 1],
            opacity: [0, 1],
            duration: 500,
          },
          220,
        )
        .add(
          '[data-beam="section-mark"], [data-beam="tick"]',
          {
            opacity: [0, 1],
            translateY: [isDesktop ? 8 : 4, 0],
            delay: stagger(70),
            duration: 480,
          },
          260,
        )
        // Stage 2: Industrial focal photograph settles into structural bay
        .add(
          '[data-hero="media-frame"]',
          {
            opacity: [0.65, 1],
            scale: [isDesktop ? 1.04 : 1.02, 1],
            duration: isDesktop ? 980 : 620,
            ease: "outQuart",
          },
          40,
        )
        // Stage 3: Editorial messaging & actions lock into alignment
        .add(
          '[data-hero="copy"]',
          {
            opacity: [0, 1],
            translateY: [isDesktop ? 18 : 10, 0],
            delay: stagger(75),
            duration: isDesktop ? 640 : 460,
          },
          110,
        )
        .add(
          '[data-beam="flange-accent"]',
          {
            scaleX: [0, 1],
            duration: 580,
          },
          320,
        )
        .add(
          '[data-hero="datum-item"]',
          {
            opacity: [0, 1],
            translateY: [isDesktop ? 10 : 6, 0],
            delay: stagger(55),
            duration: 480,
          },
          280,
        );
    });

    return () => {
      scope.revert();
    };
  }, []);

  // Controlled scroll relationship into the following section via GPU CSS var.
  // Normal page scrolling remains completely uninterrupted.
  useEffect(() => {
    const root = heroRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const height = root.offsetHeight || 1;
      const progress = Math.min(Math.max(window.scrollY / height, 0), 1);
      root.style.setProperty("--hero-scroll", progress.toFixed(4));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      aria-label={`${siteConfig.name} steel and building materials`}
      className="izems-public relative isolate flex flex-col justify-between overflow-x-clip bg-ink text-white lg:min-h-[min(86svh,820px)]"
    >
      {/* Structural-assembly drafting lines */}
      <HeroStructuralAssembly />

      {/* Desktop full-bleed right-side industrial photography stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden overflow-hidden border-l border-white/15 bg-gradient-to-br from-brand-navy-deep to-ink lg:absolute lg:inset-y-0 lg:left-1/2 lg:right-0 lg:block"
      >
        <div data-hero="media-frame" className="relative size-full will-change-transform">
          <div className="izems-hero-media relative size-full will-change-transform">
            {RANGE_VISUALS.map((visual) => {
              const isActive = visual.q === activeKey;
              return (
                <img
                  key={visual.q}
                  src={visual.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  loading={visual.q === "pipe" ? "eager" : "lazy"}
                  fetchPriority={visual.q === "pipe" ? "high" : "low"}
                  decoding={visual.q === "pipe" ? "sync" : "async"}
                  style={{ objectPosition: visual.position }}
                  className={cn(
                    "absolute inset-0 size-full object-cover transition-opacity duration-[550ms] ease-[var(--ease-industrial)] motion-reduce:transition-none",
                    isActive ? "opacity-100" : "opacity-0",
                  )}
                />
              );
            })}
          </div>
        </div>

        {/* Measured top scrim ensures high contrast behind the overlay header */}
        <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-ink/85 via-ink/35 to-transparent" />
        {/* Measured left-edge feather merges photo seamlessly into the web datum */}
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink/60 to-transparent" />
        {/* Quiet bottom scrim grounds the active material label */}
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-ink/85 via-ink/35 to-transparent" />

        {/* Quiet unboxed photograph caption synced to the hovered/focused steel range */}
        <div className="absolute bottom-24 right-8 text-right xl:right-12">
          <p className="text-xs font-medium tracking-wide text-white/70">{activeVisual.label}</p>
          <p className="mt-0.5 text-sm font-medium text-white">{activeVisual.caption}</p>
        </div>
      </div>

      {/* Main content container */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-4 pb-10 pt-28 sm:px-6 sm:pb-12 sm:pt-32 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:pb-16 lg:pt-32">
        {/* Left editorial typography column */}
        <div className="max-w-xl lg:col-span-6 lg:max-w-[34rem] lg:pr-8">
          <p
            data-hero="copy"
            className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-wide text-brand-sky sm:text-[13px]"
          >
            <span>Ikotun, Lagos</span>
            <span aria-hidden="true" className="text-white/35">
              ·
            </span>
            <span className="text-white/80">{siteConfig.tagline}</span>
          </p>

          <h1
            data-hero="copy"
            className="mt-5 text-balance font-display text-[clamp(2.45rem,5.2vw,4.15rem)] font-extrabold leading-[1.03] tracking-[-0.03em] text-white"
          >
            Premium steel,
            <br />
            supplied with confidence.
          </h1>

          <p
            data-hero="copy"
            className="mt-5 max-w-[46ch] text-base leading-relaxed text-white/78 sm:text-lg"
          >
            Pipes, tubes and structural sections for construction, fabrication and industrial
            projects.
          </p>

          <div
            data-hero="copy"
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
          >
            <Button
              asChild
              variant="brand"
              size="xl"
              className="w-full whitespace-nowrap px-7 hover:bg-white hover:text-ink focus-visible:ring-white focus-visible:ring-offset-ink sm:w-auto"
            >
              <Link to="/products">
                Explore Products
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="xl"
              className="w-full whitespace-nowrap border-white/40 bg-transparent px-7 text-white hover:border-white hover:bg-white hover:text-ink focus-visible:ring-white focus-visible:ring-offset-ink sm:w-auto"
            >
              <Link to="/" hash="contact">
                Request a Quote
              </Link>
            </Button>
          </div>
        </div>

        {/* Mobile / tablet framed industrial photograph (desktop uses full-bleed stage) */}
        <div className="lg:hidden">
          <div className="overflow-hidden rounded-sm border border-white/15 bg-gradient-to-br from-brand-navy-deep to-ink">
            <div data-hero="media-frame" className="relative aspect-[4/3] w-full">
              {RANGE_VISUALS.map((visual) => {
                const isActive = visual.q === activeKey;
                return (
                  <img
                    key={visual.q}
                    src={visual.image}
                    alt={isActive ? visual.alt : ""}
                    aria-hidden={!isActive}
                    referrerPolicy="no-referrer"
                    loading={visual.q === "pipe" ? "eager" : "lazy"}
                    fetchPriority={visual.q === "pipe" ? "high" : "low"}
                    decoding={visual.q === "pipe" ? "sync" : "async"}
                    style={{ objectPosition: visual.position }}
                    className={cn(
                      "absolute inset-0 size-full object-cover transition-opacity duration-[450ms] ease-[var(--ease-industrial)] motion-reduce:transition-none",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  />
                );
              })}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/85 to-transparent" />
              <p className="pointer-events-none absolute bottom-3 left-4 right-4 text-xs font-medium text-white/90">
                <span>{activeVisual.label}</span>
                <span aria-hidden="true" className="mx-2 text-white/40">
                  ·
                </span>
                <span className="text-white/75">{activeVisual.caption}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom architectural datum bar: real verified catalogue range links */}
      <nav
        aria-label="Steel product ranges"
        className="relative z-10 border-t border-white/12 bg-brand-navy-darkest/92 backdrop-blur-[2px]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ul className="grid grid-cols-2 divide-white/10 lg:grid-cols-4 lg:divide-x">
            {footerProductLinks.map((item, idx) => {
              const isSelected = activeKey === item.q;
              return (
                <li
                  key={item.q}
                  data-hero="datum-item"
                  className={cn(
                    "relative",
                    idx % 2 === 1 && "border-l border-white/10 lg:border-l-0",
                    idx >= 2 && "border-t border-white/10 lg:border-t-0",
                  )}
                >
                  <Link
                    to="/products"
                    search={{ q: item.q }}
                    onMouseEnter={() => setActiveKey(item.q)}
                    onFocus={() => setActiveKey(item.q)}
                    className={cn(
                      "group relative flex min-h-14 items-center justify-between gap-2 px-3 py-3.5 text-left transition-colors duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-sky sm:px-5 lg:min-h-[68px]",
                      isSelected ? "text-white" : "text-white/70 hover:text-white",
                    )}
                  >
                    {/* Subtle active indicator rail along top edge */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-0 top-0 h-[2px] origin-left bg-brand-sky transition-transform duration-[var(--duration-normal)] ease-[var(--ease-industrial)] motion-reduce:transition-none",
                        isSelected ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                      )}
                    />
                    <span className="flex min-w-0 items-baseline gap-2.5">
                      <span className="font-mono text-[11px] tabular-nums text-white/45">
                        0{idx + 1}
                      </span>
                      <span className="truncate text-sm font-semibold">{item.label}</span>
                    </span>
                    <ArrowRight
                      className={cn(
                        "hidden size-3.5 shrink-0 transition-transform duration-[var(--duration-fast)] sm:block",
                        isSelected
                          ? "translate-x-0.5 text-brand-sky"
                          : "text-white/40 group-hover:translate-x-0.5 group-hover:text-white",
                      )}
                      aria-hidden
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </section>
  );
}
