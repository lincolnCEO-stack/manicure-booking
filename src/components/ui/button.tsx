"use client";

import * as React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

// Omitindo propriedades conflitantes entre React e Framer Motion
export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "onDrag" | "onDragStart" | "onDragEnd"> {
  variant?: "neumorphic" | "glass" | "accent" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "neumorphic", size = "default", ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.97 }}
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[20px] text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer font-sans select-none will-change-transform",
          
          // VARIANTS
          // 1. Neumorphic (Sombra externa suave que simula relevo físico, se torna interna no hover/active)
          variant === "neumorphic" && [
            "bg-theme-bg text-theme-text shadow-neumorphic-out border border-[#FAFAFA]",
            "hover:shadow-neumorphic-in hover:translate-y-[0.5px]",
            "active:shadow-neumorphic-in"
          ],
          
          // 2. Glass (Aparência translúcida vítrea rosa)
          variant === "glass" && [
            "glass-morphism-pink text-theme-accent",
            "hover:bg-[rgba(224,17,95,0.06)] hover:scale-[1.01] hover:shadow-md"
          ],
          
          // 3. Accent (Destaque sólido - Magenta/Rosa Choque Premium)
          variant === "accent" && [
            "bg-theme-accent text-white shadow-lg shadow-[rgba(224,17,95,0.22)]",
            "hover:bg-theme-accent-hover hover:scale-[1.02] hover:shadow-xl hover:shadow-[rgba(224,17,95,0.3)]",
            "active:scale-[0.98]"
          ],
          
          // 4. Ghost (Invisível por padrão, realça no hover)
          variant === "ghost" && [
            "text-theme-text bg-transparent",
            "hover:bg-theme-bg-soft hover:text-theme-accent"
          ],

          // SIZES
          size === "default" && "h-11 px-6 py-2.5",
          size === "sm" && "h-9 rounded-[14px] px-4 py-2 text-xs",
          size === "lg" && "h-13 rounded-[24px] px-8 text-base",
          size === "icon" && "h-11 w-11 rounded-[16px]",

          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
