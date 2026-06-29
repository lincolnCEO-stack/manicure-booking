"use client";

import { motion, Variants } from "framer-motion";
import { cn } from "@/lib/utils";

interface AnimatedTitleProps {
  text: string;
  className?: string;
  tag?: "h1" | "h2" | "h3" | "h4" | "p";
  delay?: number;
}

export function AnimatedTitle({ text, className = "", tag = "h2", delay = 0 }: AnimatedTitleProps) {
  const Tag = tag;

  // Quebrar o texto em palavras para animação sequencial
  const words = text.split(" ");

  // Variantes do container pai
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (customDelay: number) => ({
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: customDelay,
      },
    }),
  };

  // Variantes de cada caractere (fade e leve subida com efeito elástico spring)
  const childVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 15,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        damping: 18,
        stiffness: 90,
      },
    },
  };

  return (
    <Tag className={cn("overflow-hidden inline-block", className)}>
      <motion.span
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-10% 0px" }}
        custom={delay}
        className="inline-block"
      >
        {words.map((word, wordIndex) => (
          <span key={wordIndex} className="inline-block whitespace-nowrap mr-[0.25em]">
            {word.split("").map((char, charIndex) => (
              <motion.span
                key={charIndex}
                variants={childVariants}
                className="inline-block"
              >
                {char}
              </motion.span>
            ))}
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
