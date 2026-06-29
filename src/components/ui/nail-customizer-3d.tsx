"use client";

import { useState, useEffect, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Center } from "@react-three/drei";
import { motion } from "framer-motion";
import { Sparkles, RefreshCw, ZoomIn } from "lucide-react";

// Interfaces das escolhas
type NailFormat = "square" | "almond" | "stiletto" | "coffin";
type NailColor = "red" | "white" | "pink" | "gold";

interface ColorProps {
  color: string;
  roughness: number;
  metalness: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
}

// Configurações físicas dos materiais
const colorMaterials: Record<NailColor, ColorProps> = {
  red: {
    color: "#8B001A", // Vermelho Verniz Profundo
    roughness: 0.05,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
  },
  white: {
    color: "#FAFAFA", // Branco Nacarado
    roughness: 0.12,
    metalness: 0.4,
    clearcoat: 0.8,
    clearcoatRoughness: 0.1,
  },
  pink: {
    color: "#E8A7B5", // Rosa Matte Aveludado
    roughness: 0.95,
    metalness: 0.0,
    clearcoat: 0.0,
  },
  gold: {
    color: "#D4AF37", // Ouro Líquido Cromado
    roughness: 0.18,
    metalness: 0.95,
    clearcoat: 0.5,
  },
};

// Componente 3D que renderiza uma única unha adaptativa
function NailMesh({ format, colorKey }: { format: NailFormat; colorKey: NailColor }) {
  // Ajuste de dimensões com base no formato
  let radiusTop = 0.5;
  let radiusBottom = 0.5;
  let height = 1.2;

  if (format === "stiletto") {
    radiusTop = 0.02; // Pontuda no topo
    radiusBottom = 0.42;
    height = 1.5;
  } else if (format === "almond") {
    radiusTop = 0.3; // Ovalada
    radiusBottom = 0.42;
    height = 1.3;
  } else if (format === "coffin") {
    radiusTop = 0.22; // Trapézio (bailarina)
    radiusBottom = 0.42;
    height = 1.45;
  } else {
    // Square
    radiusTop = 0.42;
    radiusBottom = 0.42;
    height = 1.25;
  }

  const matProps = colorMaterials[colorKey];

  return (
    <mesh castShadow receiveShadow>
      {/* Geometria curvada como um segmento de cilindro para simular a curvatura da unha */}
      <cylinderGeometry args={[radiusTop, radiusBottom, height, 32, 4, true, -0.8, 1.6]} />
      <meshPhysicalMaterial
        color={matProps.color}
        roughness={matProps.roughness}
        metalness={matProps.metalness}
        clearcoat={matProps.clearcoat ?? 0}
        clearcoatRoughness={matProps.clearcoatRoughness ?? 0.1}
        side={2} // DoubleSide
        envMapIntensity={1.2}
      />
    </mesh>
  );
}

// Representa a mão de mannequin de suporte com os dedos e unhas montados
function MannequinHand({ format, colorKey }: { format: NailFormat; colorKey: NailColor }) {
  // Definição dos dedos (posição, escala e rotação)
  const fingers = [
    { name: "Mínimo", x: -1.3, y: -0.3, z: 0.05, height: 1.5, rotZ: 0.08 },
    { name: "Anelar", x: -0.65, y: 0.0, z: 0.0, height: 1.8, rotZ: 0.03 },
    { name: "Médio", x: 0.0, y: 0.1, z: 0.0, height: 1.95, rotZ: 0.0 },
    { name: "Indicador", x: 0.65, y: 0.0, z: 0.0, height: 1.75, rotZ: -0.03 },
    { name: "Polegar", x: 1.3, y: -0.5, z: 0.1, height: 1.3, rotZ: -0.1 },
  ];

  return (
    <group rotation={[0.2, 0, 0]}>
      {/* Base do suporte de exibição (Design Luxuoso de Mármore/Metal) */}
      <mesh position={[0, -1.8, -0.1]} receiveShadow>
        <cylinderGeometry args={[2.0, 2.2, 0.4, 32]} />
        <meshStandardMaterial color="#4A373B" roughness={0.4} metalness={0.8} />
      </mesh>

      {/* Dedos e Unhas */}
      {fingers.map((finger, idx) => (
        <group
          key={idx}
          position={[finger.x, -1.5, finger.z]}
          rotation={[0, 0, finger.rotZ]}
        >
          {/* O Dedo (Manequim) */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.3, 0.32, finger.height, 16]} />
            <meshStandardMaterial color="#E8D5D8" roughness={0.75} />
          </mesh>

          {/* A Unha (posicionada na ponta frontal do dedo) */}
          <group position={[0, finger.height / 2 - 0.1, 0.22]} rotation={[-0.1, 0, 0]}>
            <NailMesh format={format} colorKey={colorKey} />
          </group>
        </group>
      ))}
    </group>
  );
}

export function NailCustomizer3D() {
  const [mounted, setMounted] = useState(false);
  const [format, setFormat] = useState<NailFormat>("almond");
  const [color, setColor] = useState<NailColor>("red");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Placeholder enquanto monta no cliente (evita quebra de SSR no Next.js)
    return (
      <div className="w-full h-[450px] rounded-[32px] bg-theme-bg shadow-neumorphic-in flex items-center justify-center border border-theme-border/30">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-theme-muted" />
          <span className="font-sans text-xs text-theme-text/60">Inicializando Estúdio 3D...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Área da Tela 3D (Canvas) */}
      <div className="lg:col-span-8 h-[450px] relative rounded-[32px] overflow-hidden bg-gradient-to-b from-[#FFF5F7] to-[#FAFAFA] border border-theme-border/20 shadow-neumorphic-out">
        {/* Dica flutuante */}
        <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/70 backdrop-blur-md border border-white/50 text-[10px] sm:text-xs font-semibold text-theme-text shadow-sm select-none">
          <ZoomIn className="w-3.5 h-3.5 text-theme-accent animate-pulse" />
          Arraste para girar a mão • Use o Scroll para aproximar
        </div>

        <Canvas shadows camera={{ position: [0, 0, 4.5], fov: 45 }}>
          <ambientLight intensity={1.1} />
          {/* Luz de estúdio direcional suave para reflexos */}
          <directionalLight
            position={[5, 8, 5]}
            intensity={1.5}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight position={[-5, 5, -5]} intensity={0.4} />
          {/* Luz de preenchimento rosa */}
          <pointLight position={[0, -2, 2]} intensity={0.8} color="#FF2E93" />

          <Suspense fallback={null}>
            <Center>
              <MannequinHand format={format} colorKey={color} />
            </Center>
            <OrbitControls
              enableZoom={true}
              maxDistance={8}
              minDistance={3}
              enablePan={false}
              maxPolarAngle={Math.PI / 1.8}
              minPolarAngle={Math.PI / 3}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Painel de Customização */}
      <div className="lg:col-span-4 flex flex-col justify-between p-6 sm:p-8 rounded-[32px] bg-theme-bg border border-[#FAFAFA] shadow-neumorphic-out">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h4 className="font-serif text-2xl font-bold text-theme-text flex items-center gap-2">
              Espaço 3D
              <Sparkles className="w-5 h-5 text-theme-accent" />
            </h4>
            <p className="font-sans text-xs text-theme-text/70 leading-relaxed">
              Personalize o formato e acabamento para visualizar os modelos antes do agendamento.
            </p>
          </div>

          <hr className="border-theme-border/20" />

          {/* 1. Escolha de Formatos */}
          <div className="flex flex-col gap-3">
            <span className="font-sans text-xs font-semibold uppercase tracking-wider text-theme-text/80">
              Formatos de Unha
            </span>
            <div className="grid grid-cols-2 gap-3">
              {(["square", "almond", "stiletto", "coffin"] as const).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setFormat(fmt)}
                  className={`py-3 px-4 rounded-2xl text-xs font-semibold capitalize border transition-all duration-300 cursor-pointer ${
                    format === fmt
                      ? "bg-theme-bg shadow-neumorphic-in text-theme-accent border-theme-accent/20"
                      : "bg-theme-bg shadow-neumorphic-out border-transparent text-theme-text hover:shadow-neumorphic-in"
                  }`}
                >
                  {fmt === "coffin" ? "Bailarina (Coffin)" : fmt === "almond" ? "Amendoada" : fmt === "square" ? "Quadrada" : "Stiletto"}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Escolha de Cores / Materiais */}
          <div className="flex flex-col gap-3">
            <span className="font-sans text-xs font-semibold uppercase tracking-wider text-theme-text/80">
              Cor e Acabamento
            </span>
            <div className="grid grid-cols-2 gap-3">
              {(["red", "white", "pink", "gold"] as const).map((col) => (
                <button
                  key={col}
                  onClick={() => setColor(col)}
                  className={`py-3 px-3 rounded-2xl text-xs font-semibold capitalize border transition-all duration-300 flex items-center gap-2.5 cursor-pointer ${
                    color === col
                      ? "bg-theme-bg shadow-neumorphic-in text-theme-accent border-theme-accent/20"
                      : "bg-theme-bg shadow-neumorphic-out border-transparent text-theme-text hover:shadow-neumorphic-in"
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-black/5"
                    style={{ backgroundColor: colorMaterials[col].color }}
                  />
                  <span>
                    {col === "red"
                      ? "Verniz Vermelho"
                      : col === "white"
                      ? "Branco Nacarado"
                      : col === "pink"
                      ? "Rosa Matte"
                      : "Ouro Cromado"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-4 text-center rounded-[20px] bg-theme-accent text-white font-sans text-sm font-bold shadow-lg shadow-[rgba(224,17,95,0.25)] select-none border border-transparent cursor-pointer"
          >
            Escolher este Estilo
          </motion.div>
        </div>
      </div>
    </div>
  );
}
