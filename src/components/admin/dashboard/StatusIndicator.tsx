import {
  AlertCircle,
  CheckCircle2,
  Info,
  Minus,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type OperationalTone = "nominal" | "info" | "warning" | "critical" | "neutral";

const toneMap: Record<OperationalTone, { color: string; Icon: LucideIcon }> = {
  nominal: { color: "text-success-foreground", Icon: CheckCircle2 },
  info: { color: "text-info-foreground", Icon: Info },
  warning: { color: "text-warning-foreground", Icon: TriangleAlert },
  critical: { color: "text-danger-foreground", Icon: AlertCircle },
  neutral: { color: "text-muted-foreground", Icon: Minus },
};

export function StatusIndicator({
  tone = "neutral",
  label,
  className,
}: {
  tone?: OperationalTone;
  label: string;
  className?: string;
}) {
  const { color, Icon } = toneMap[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap",
        color,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span>{label}</span>
    </span>
  );
}
