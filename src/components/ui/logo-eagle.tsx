"use client";

import { motion, Variants } from "framer-motion";

interface LogoEagleProps {
  className?: string;
  size?: number;
}

export function LogoEagle({ className = "", size = 80 }: LogoEagleProps) {
  // Configuração do efeito de autoescrita (path drawing)
  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: {
      pathLength: 1,
      opacity: 1,
      transition: {
        duration: 2.2,
        ease: "easeInOut",
      },
    },
  };

  // Efeito de batimento suave de asas e morphing sutil pós-desenho
  const wingVariants: Variants = {
    hidden: { scaleY: 1, rotate: 0 },
    visible: {
      scaleY: [1, 1.04, 0.97, 1.04, 1],
      rotate: [0, 0.5, -0.5, 0.5, 0],
      transition: {
        duration: 6,
        repeat: Infinity,
        ease: "easeInOut",
        delay: 2.2, // Inicia exatamente quando o desenho termina
      },
    },
  };

  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <motion.svg
        viewBox="0 0 100 100"
        className="w-full h-full text-theme-accent"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Grupo das asas animadas em loop com origem na articulação central */}
        <motion.g
          variants={wingVariants}
          initial="hidden"
          animate="visible"
          style={{ originX: "50px", originY: "30px" }}
        >
          {/* Asa Esquerda - Linhas principais e secundárias */}
          <motion.path
            d="M 47 28 Q 20 15 8 40 Q 30 38 48 33"
            variants={pathVariants}
            initial="hidden"
            animate="visible"
          />
          <motion.path
            d="M 48 33 Q 28 45 18 52 Q 35 48 49 36"
            variants={pathVariants}
            initial="hidden"
            animate="visible"
          />

          {/* Asa Direita - Linhas principais e secundárias */}
          <motion.path
            d="M 53 28 Q 80 15 92 40 Q 70 38 52 33"
            variants={pathVariants}
            initial="hidden"
            animate="visible"
          />
          <motion.path
            d="M 52 33 Q 72 45 82 52 Q 65 48 51 36"
            variants={pathVariants}
            initial="hidden"
            animate="visible"
          />
        </motion.g>

        {/* Cabeça / Bico da Águia */}
        <motion.path
          d="M 50 18 L 54 26 L 46 26 Z"
          variants={pathVariants}
          initial="hidden"
          animate="visible"
          fill="rgba(224, 17, 95, 0.03)"
        />

        {/* Corpo e Penas da Cauda */}
        <motion.path
          d="M 49 36 L 45 68 L 50 75 L 55 68 L 51 36"
          variants={pathVariants}
          initial="hidden"
          animate="visible"
          fill="rgba(224, 17, 95, 0.03)"
        />

        {/* Linhas internas de textura corporal */}
        <motion.path
          d="M 46 45 L 54 45"
          variants={pathVariants}
          initial="hidden"
          animate="visible"
        />
        <motion.path
          d="M 45 54 L 55 54"
          variants={pathVariants}
          initial="hidden"
          animate="visible"
        />
      </motion.svg>
    </div>
  );
}
