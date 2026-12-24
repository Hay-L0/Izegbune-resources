import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, Loader2, TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Loading indicators                                                         */
/* -------------------------------------------------------------------------- */

export interface LoadingSpinnerProps {
  className?: string;
  label?: string;
}

/** Inline accessible loading spinner honoring reduced-motion preferences. */
export function LoadingSpinner({ className, label = "Loading" }: LoadingSpinnerProps) {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <Loader2
        className={cn("size-4 animate-spin text-brand-steel motion-reduce:animate-none", className)}
        aria-hidden
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export interface LoadingStateProps {
  title?: string;
  description?: string;
  className?: string;
}

/** Centered section loading state for asynchronous data regions. */
export function LoadingState({
  title = "Loading…",
  description,
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-border bg-surface px-6 py-12 text-center",
        className,
      )}
    >
      <Loader2
        className="size-6 animate-spin text-brand-steel motion-reduce:animate-none"
        aria-hidden
      />
      <p className="mt-3 font-display text-sm font-semibold text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Empty state                                                                */
/* -------------------------------------------------------------------------- */

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

/** Restrained editorial-industrial empty state for lists, tables, and filters. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border-strong bg-surface px-6 py-14 text-center",
        className,
      )}
    >
      {Icon && (
        <div className="mb-4 flex size-11 items-center justify-center rounded-md border border-border bg-surface-sunken text-muted-foreground">
          <Icon className="size-5" aria-hidden />
        </div>
      )}
      <h3 className="font-display text-lg font-bold tracking-tight text-foreground">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{action}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Error state                                                                */
/* -------------------------------------------------------------------------- */

export interface ErrorStateProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

/** Accessible alert state for failed data fetches or form/section errors. */
export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't complete this request. Please try again.",
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-danger-border bg-danger-surface px-6 py-12 text-center",
        className,
      )}
    >
      <div className="mb-4 flex size-11 items-center justify-center rounded-md border border-danger-border bg-surface text-danger">
        <AlertCircle className="size-5" aria-hidden />
      </div>
      <h3 className="font-display text-lg font-bold tracking-tight text-foreground">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
      {action && <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{action}</div>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Semantic status indicator (never color-only)                               */
/* -------------------------------------------------------------------------- */

export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

const statusStyles: Record<StatusTone, { wrap: string; Icon: LucideIcon | null }> = {
  neutral: { wrap: "text-muted-foreground", Icon: null },
  info: { wrap: "text-info-foreground", Icon: Info },
  success: { wrap: "text-success-foreground", Icon: CheckCircle2 },
  warning: { wrap: "text-warning-foreground", Icon: TriangleAlert },
  danger: { wrap: "text-danger-foreground", Icon: AlertCircle },
};

export interface StatusLabelProps {
  tone?: StatusTone;
  children: ReactNode;
  hideIcon?: boolean;
  className?: string;
}

/** Unboxed status text paired with an icon so state is never conveyed by hue alone. */
export function StatusLabel({
  tone = "neutral",
  children,
  hideIcon = false,
  className,
}: StatusLabelProps) {
  const { wrap, Icon } = statusStyles[tone];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold", wrap, className)}>
      {!hideIcon && Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
      <span>{children}</span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Editorial section heading                                                  */
/* -------------------------------------------------------------------------- */

export interface SectionHeadingProps {
  title: string;
  description?: string;
  eyebrow?: string;
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
}

/** Consistent heading rhythm for public sections and structured admin views. */
export function SectionHeading({
  title,
  description,
  eyebrow,
  align = "left",
  action,
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        !centered && "sm:flex-row sm:items-end sm:justify-between",
        centered && "items-center text-center",
        className,
      )}
    >
      <div className={cn(centered && "max-w-2xl")}>
        {eyebrow && (
          <p className="mb-2 text-sm font-medium text-brand-steel">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-balance text-[length:var(--text-title)] font-extrabold leading-tight tracking-tight text-foreground">
          {title}
        </h2>
        {description && (
          <p className={cn("mt-3 text-base leading-relaxed text-muted-foreground", !centered && "max-w-2xl")}>
            {description}
          </p>
        )}
      </div>
      {action && !centered && <div className="shrink-0">{action}</div>}
    </div>
  );
}
