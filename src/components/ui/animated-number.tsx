import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface AnimatedNumberProps {
  value: number;
  className?: string;
  format?: (val: number) => string;
}

/**
 * Adapted from Vengeance UI (`@vengeanceui/animated-number`) using `motion/react`.
 * Strictly enforces tabular numerals (`tabular-nums`) and SSR-safe immediate display without hydration flash.
 */
export function AnimatedNumber({ value, className, format }: AnimatedNumberProps) {
  const formatted = format ? format(value) : value.toLocaleString("en-US");
  const chars = formatted.split("");

  return (
    <span
      className={cn("inline-flex items-baseline font-mono tabular-nums", className)}
      aria-label={formatted}
    >
      <span aria-hidden className="inline-flex items-baseline overflow-hidden">
        {chars.map((char, idx) =>
          /\d/.test(char) ? (
            <span
              key={`slot-${chars.length - idx}`}
              className="relative inline-flex h-[1.15em] min-w-[0.62ch] items-center justify-center overflow-hidden"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={`${chars.length - idx}-${char}`}
                  initial={{ y: "65%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "-65%", opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              </AnimatePresence>
            </span>
          ) : (
            <span key={`sep-${idx}-${char}`} className="inline-block">
              {char}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
