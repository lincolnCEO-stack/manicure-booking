"use client";

import { motion } from "framer-motion";

export function AmbientBg() {
  return (
    <div className="absolute inset-0 -z-50 overflow-hidden bg-theme-bg select-none pointer-events-none">
      {/* Círculo Fluido 1 - Rosa Choque / Magenta */}
      <motion.div
        className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-gradient-to-tr from-[#FF2E93] to-[#E0115F] blur-[100px] opacity-[0.05]"
        animate={{
          x: [0, 70, -30, 0],
          y: [0, -40, 50, 0],
          scale: [1, 1.15, 0.9, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Círculo Fluido 2 - Quartzito / Rosa Suave */}
      <motion.div
        className="absolute top-1/3 left-1/4 w-[28rem] h-[28rem] rounded-full bg-gradient-to-br from-[#D4B2B8] to-[#FFF5F7] blur-[120px] opacity-[0.06]"
        animate={{
          x: [0, -80, 40, 0],
          y: [0, 60, -50, 0],
          scale: [1, 0.9, 1.1, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Círculo Fluido 3 - Rosa Velho / Magenta */}
      <motion.div
        className="absolute -bottom-20 -right-20 w-96 h-96 rounded-full bg-gradient-to-tl from-[#E0115F] to-[#4A373B] blur-[90px] opacity-[0.04]"
        animate={{
          x: [0, -50, 30, 0],
          y: [0, 30, -45, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      {/* Grade decorativa sutil para simular textura neoclássica premium */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#E8D5D8_1px,transparent_1px),linear-gradient(to_bottom,#E8D5D8_1px,transparent_1px)] bg-[size:6rem_6rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_60%,transparent_100%)] opacity-[0.07]" />
    </div>
  );
}
