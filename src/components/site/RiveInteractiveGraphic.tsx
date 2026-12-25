import { useEffect, useState, type ComponentType } from "react";
import { cn } from "@/lib/utils";

type RiveProps = {
  /** Optional path to a `.riv` binary asset in `/public`. Falls back cleanly if absent or errored. */
  src?: string;
  stateMachines?: string | string[];
  className?: string;
  label: string;
  /** Industrial vector fallback displayed on SSR, reduced-motion, or when `.riv` assets are unavailable. */
  fallback: React.ReactNode;
};

/**
 * Progressive `@rive-app/react-canvas` container with SSR safety, reduced-motion compliance,
 * and automatic SVG/React fallback whenever a `.riv` file is not supplied or fails to load.
 */
export function RiveInteractiveGraphic({
  src,
  stateMachines,
  className,
  label,
  fallback,
}: RiveProps) {
  const [RiveComponent, setRiveComponent] = useState<ComponentType<{
    src: string;
    stateMachines?: string | string[];
    className?: string;
  }> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!src) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;

    fetch(src, { method: "HEAD" })
      .then((res) => {
        if (!res.ok) throw new Error("Rive asset not available");
        return import("@rive-app/react-canvas");
      })
      .then((mod) => {
        if (cancelled) return;
        const Rive = mod.default;
        setRiveComponent(() => function RiveView(props: {
          src: string;
          stateMachines?: string | string[];
          className?: string;
        }) {
          return <Rive src={props.src} stateMachines={props.stateMachines} className={props.className} />;
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <div role="img" aria-label={label} className={cn("relative overflow-hidden", className)}>
      {src && !failed && RiveComponent ? (
        <RiveComponent src={src} stateMachines={stateMachines} className="size-full" />
      ) : (
        fallback
      )}
    </div>
  );
}
