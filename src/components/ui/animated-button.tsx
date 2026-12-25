import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import { buttonVariants, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Adapted from Vengeance UI (`@vengeanceui/animated-button`) for IZEMS Global Resources Ltd.
 * Combines shadcn/ui `buttonVariants` with a restrained spring press + diagonal metallic sheen on hover.
 */
export const AnimatedButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "brand", size = "lg", asChild = false, loading = false, disabled, children, ...props },
    ref,
  ) => {
    const isDisabled = disabled || loading;
    const sheenClass =
      "group relative overflow-hidden active:translate-y-0 transition-[color,background-color,border-color,box-shadow] duration-[var(--duration-fast)]";

    if (asChild) {
      return (
        <Slot
          ref={ref}
          aria-busy={loading || undefined}
          className={cn(buttonVariants({ variant, size }), sheenClass, className)}
          {...props}
        >
          {children}
        </Slot>
      );
    }

    return (
      <motion.button
        ref={ref}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        whileHover={isDisabled ? undefined : { y: -1 }}
        whileTap={isDisabled ? undefined : { scale: 0.985, y: 0 }}
        transition={{ type: "spring", stiffness: 460, damping: 32, mass: 0.5 }}
        className={cn(buttonVariants({ variant, size }), sheenClass, className)}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 ease-[var(--ease-industrial)] group-hover:translate-x-[320%] motion-reduce:hidden"
        />
        <span className="relative z-10 inline-flex items-center gap-2">
          {loading && <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />}
          {children}
        </span>
      </motion.button>
    );
  },
);
AnimatedButton.displayName = "AnimatedButton";
