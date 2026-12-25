import { useRouterState } from "@tanstack/react-router";

/**
 * Subtle non-blocking route transition progress indicator mounted in `__root.tsx`.
 * Uses pure CSS transform animation (`izems-route-progress`) and hides when idle.
 */
export function RouteProgressBar() {
  const isLoading = useRouterState({ select: (s) => s.isLoading });

  if (!isLoading) return null;

  return (
    <div
      role="progressbar"
      aria-label="Loading page"
      aria-valuetext="Loading"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2.5px] overflow-hidden bg-brand-sky/25"
    >
      <div className="izems-route-progress h-full w-1/2 bg-gradient-to-r from-brand-sky via-brand-cta to-brand-sky" />
    </div>
  );
}
