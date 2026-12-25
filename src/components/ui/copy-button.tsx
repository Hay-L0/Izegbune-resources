import * as React from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface CopyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Text copied to the clipboard when clicked. */
  value: string;
  /** Accessible label & tooltip description (e.g. "Copy SKU"). */
  label?: string;
  /** Optional toast confirmation message shown after copying. */
  toastMessage?: string;
  /** Surface context styling: "light" on cards/tables, "dark" on navy/cobalt bands. */
  surface?: "light" | "dark";
}

/**
 * Adapted from Vengeance UI (`@vengeanceui/copy-button`) for IZEMS Global Resources Ltd.
 * Uses semantic design tokens, accessible status announcements, and reduced-motion friendly feedback.
 */
export function CopyButton({
  value,
  label = "Copy to clipboard",
  toastMessage,
  surface = "light",
  className,
  onClick,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function handleCopy(e: React.MouseEvent<HTMLButtonElement>) {
    onClick?.(e);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (toastMessage) toast.success(toastMessage);
    } catch {
      toast.error("Could not copy automatically. Please select and copy manually.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Copied" : label}
      title={copied ? "Copied" : label}
      className={cn(
        "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm border transition-colors duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        surface === "dark"
          ? "border-white/25 bg-white/10 text-white/85 hover:border-brand-sky hover:bg-white/15 hover:text-white"
          : "border-border bg-surface text-muted-foreground hover:border-brand-steel hover:bg-surface-sunken hover:text-ink",
        copied &&
          (surface === "dark"
            ? "border-brand-sky text-brand-sky"
            : "border-success-border bg-success-surface text-success-foreground"),
        className,
      )}
      {...props}
    >
      <span className="sr-only">{copied ? "Copied" : label}</span>
      {copied ? (
        <Check className="size-3.5" aria-hidden />
      ) : (
        <Copy className="size-3.5" aria-hidden />
      )}
    </button>
  );
}
