import { useCallback, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Pause, Play } from "lucide-react";
import heroPipes from "@/assets/hero-pipes.jpg";
import placeholderStructural from "@/assets/placeholder-structural.jpg";
import placeholderSupply from "@/assets/placeholder-supply.jpg";
import { claims, resolveClaim } from "@/lib/company-claims";
import { cn } from "@/lib/utils";

const SLIDE_MS = 7000;

const slides = [
  {
    image: heroPipes,
    position: "center 55%",
    label: "Steel pipes",
    title: "Premium steel, supplied with confidence.",
    text: "Pipes, tubes and sections for construction, fabrication and industrial projects.",
  },
  {
    image: placeholderStructural,
    position: "center 45%",
    label: "Structural steel",
    title: "Structural steel built to carry the load.",
    text: resolveClaim(claims.heroStructural)?.text ?? "",
  },
  {
    image: placeholderSupply,
    position: "30% 70%",
    label: resolveClaim(claims.delivery)?.title ?? "Delivery",
    title: resolveClaim(claims.heroDelivery)?.title ?? "",
    text: resolveClaim(claims.heroDelivery)?.text ?? "",
  },
] as const;

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const paused = userPaused || hovering;

  const next = useCallback(() => setIndex((i) => (i + 1) % slides.length), []);
  const slide = slides[index];

  return (
    <section
      id="home"
      aria-roledescription="carousel"
      aria-label="Featured supply"
      className="izems-public relative isolate flex min-h-[620px] h-[100svh] max-h-[920px] w-full items-end overflow-hidden bg-ink"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setHovering(true)}
      onBlurCapture={() => setHovering(false)}
    >
      {slides.map((s, i) => (
        <div
          key={s.label}
          aria-hidden={i !== index}
          className={cn(
            "absolute inset-0 -z-10 transition-opacity duration-[1200ms] ease-in-out motion-reduce:transition-none",
            i === index ? "opacity-100" : "opacity-0",
          )}
        >
          <img
            src={s.image}
            alt=""
            className={cn("size-full object-cover", i === index && "izems-hero-image")}
            style={{ objectPosition: s.position }}
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "low"}
            decoding={i === 0 ? "sync" : "async"}
          />
        </div>
      ))}

      {/* Overlays: strong on the text side, lighter on the image side */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/95 via-ink/70 to-ink/20" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-ink/90 to-transparent" />

      <div className="mx-auto w-full max-w-7xl px-4 pb-28 pt-32 sm:px-6 sm:pb-32 lg:px-8">
        <div
          key={index}
          className="max-w-3xl animate-[izems-fade-in_0.8s_ease] motion-reduce:animate-none"
        >
          <h1 className="text-balance font-display text-[2.5rem] font-extrabold leading-[1.04] tracking-tight text-white sm:text-6xl lg:text-7xl">
            {slide.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/85 sm:text-xl">
            {slide.text}
          </p>
        </div>

        <div className="mt-9 flex flex-wrap gap-4">
          <Link
            to="/products"
            className="inline-flex h-12 items-center gap-2 rounded-md bg-steel px-7 text-base font-semibold text-white transition-colors hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            Explore Products <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link
            to="/"
            hash="contact"
            className="inline-flex h-12 items-center rounded-md border border-white/60 px-7 text-base font-semibold text-white transition-colors hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            Request a Quote
          </Link>
        </div>
      </div>

      {/* Slide indicator: three beam-length segments that fill as the slide plays */}
      <div className="absolute inset-x-0 bottom-0 pb-6">
        <div className="mx-auto flex max-w-7xl items-end gap-4 pl-4 pr-20 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setUserPaused((v) => !v)}
            aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
            className="mb-1 inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/40 text-white transition-colors hover:bg-white hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {userPaused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
          <ul className="grid flex-1 grid-cols-3 gap-3 sm:max-w-xl" aria-label="Choose slide">
            {slides.map((s, i) => (
              <li key={s.label}>
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show slide ${i + 1}: ${s.label}`}
                  aria-current={i === index ? "true" : undefined}
                  className="group block w-full rounded-sm py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span className="relative block h-0.5 w-full overflow-hidden bg-white/30">
                    {i < index && <span className="absolute inset-0 bg-white" />}
                    {i === index && (
                      <span
                        key={index}
                        data-paused={paused}
                        onAnimationEnd={next}
                        style={{ "--slide-ms": `${SLIDE_MS}ms` } as CSSProperties}
                        className="izems-tick-fill absolute inset-0 bg-white"
                      />
                    )}
                  </span>
                  <span
                    className={cn(
                      "mt-2 hidden text-xs font-medium transition-colors sm:block",
                      i === index ? "text-white" : "text-white/60 group-hover:text-white",
                    )}
                  >
                    {s.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
