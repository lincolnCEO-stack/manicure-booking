"use client";

import * as React from "react";
import { motion, useMotionValue, useTransform, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export interface CardProps extends Omit<HTMLMotionProps<"div">, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "style"> {
  variant?: "default" | "neumorphic" | "glass";
  tilt?: boolean; // Habilita rotação isométrica 3D no hover
  hoverScale?: boolean; // Leve escala ao passar o mouse
  style?: React.CSSProperties | HTMLMotionProps<"div">["style"];
  children?: React.ReactNode;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", tilt = false, hoverScale = false, children, ...props }, ref) => {
    // Valores de posição do mouse para cálculo de inclinação
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    // Mapeamento das coordenadas do mouse para ângulos de rotação em graus (limite de 8 graus)
    const rotateX = useTransform(y, [-150, 150], [8, -8]);
    const rotateY = useTransform(x, [-150, 150], [-8, 8]);

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
      if (!tilt) return;
      const element = event.currentTarget;
      const rotateRect = element.getBoundingClientRect();
      
      const width = rotateRect.width;
      const height = rotateRect.height;
      
      // Encontrar a posição relativa do cursor ao centro do card
      const mouseX = event.clientX - rotateRect.left - width / 2;
      const mouseY = event.clientY - rotateRect.top - height / 2;
      
      x.set(mouseX);
      y.set(mouseY);
    };

    // Restaurar a rotação inicial quando o mouse sai do elemento
    const handleMouseLeave = () => {
      x.set(0);
      y.set(0);
    };

    // Suporte a teclado para cards clicáveis (Acessibilidade WCAG AA)
    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (props.onClick && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        // Usar um typeassertion seguro para acionar o clique
        (event.currentTarget as HTMLDivElement).click();
      }
    };

    const isClickable = !!props.onClick;

    return (
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onKeyDown={isClickable ? handleKeyDown : undefined}
        role={isClickable ? "button" : undefined}
        tabIndex={isClickable ? 0 : undefined}
        style={
          tilt
            ? {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
                perspective: 1000,
              }
            : undefined
        }
        whileHover={hoverScale ? { scale: 1.015, y: -3 } : undefined}
        transition={{ type: "spring", stiffness: 350, damping: 28 }}
        className={cn(
          "rounded-[28px] border border-transparent p-6 transition-all duration-300 font-sans will-change-transform",
          isClickable && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-theme-accent",
          
          // VARIANTS
          variant === "default" && "bg-white border-theme-border/40 shadow-sm",
          variant === "neumorphic" && "bg-theme-bg shadow-neumorphic-out border border-[#FAFAFA]",
          variant === "glass" && "glass-morphism",
          
          className
        )}
        {...props}
      >
        {/* Adiciona efeito preserve-3d nos filhos se o tilt estiver ativo para que flutuem */}
        <div style={tilt ? { transform: "translateZ(30px)", transformStyle: "preserve-3d" } : undefined}>
          {children}
        </div>
      </motion.div>
    );
  }
);
Card.displayName = "Card";

export { Card };
