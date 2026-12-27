import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type DashboardSectionHeaderProps = {
  index?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
};

export function DashboardSectionHeader({
  index,
  title,
  description,
  action,
  className,
}: DashboardSectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 border-b border-border pb-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        {index && (
          <p className="font-mono text-[11px] font-medium tracking-[0.04em] text-brand-steel">
            {index}
          </p>
        )}
        <h2 className="font-display text-lg font-extrabold tracking-tight text-primary sm:text-xl">
          {title}
        </h2>
        {description && (
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}
