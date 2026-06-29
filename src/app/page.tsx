"use client";

import { motion, Variants } from "framer-motion";
import { LogoEagle } from "@/components/ui/logo-eagle";
import { AmbientBg } from "@/components/ui/ambient-bg";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NailCustomizer3D } from "@/components/ui/nail-customizer-3d";
import { AnimatedTitle } from "@/components/ui/animated-title";
import { Sparkles, Calendar, Award, Star, Compass, ArrowRight } from "lucide-react";

export default function Home() {
  // Variantes para animação das seções na rolagem (Scroll Reveal)
  const revealVariants: Variants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 70,
        damping: 15,
      },
    },
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col bg-theme-bg overflow-x-hidden">
      {/* Fundo Líquido Suave com Textura Neoclássica */}
      <AmbientBg />

      {/* 1. Header (Navegação Luxuosa) */}
      <header className="w-full max-w-7xl mx-auto px-6 h-24 flex items-center justify-between z-20 relative">
        <div className="flex items-center gap-3">
          <LogoEagle size={46} />
          <span className="font-serif text-xl font-bold tracking-widest text-theme-text uppercase">
            Eagle
          </span>
        </div>
        
        {/* Navegação Principal Desktop */}
        <nav className="hidden md:flex items-center gap-8 px-6 py-2.5 rounded-full bg-white/40 backdrop-blur-md border border-white/50 shadow-sm">
          <a href="#inicio" className="font-sans text-xs font-semibold text-theme-text hover:text-theme-accent transition-colors">
            Início
          </a>
          <a href="#servicos" className="font-sans text-xs font-semibold text-theme-text hover:text-theme-accent transition-colors">
            Diferenciais
          </a>
          <a href="#estudio3d" className="font-sans text-xs font-semibold text-theme-text hover:text-theme-accent transition-colors">
            Estúdio 3D
          </a>
          <a href="#sobre" className="font-sans text-xs font-semibold text-theme-text hover:text-theme-accent transition-colors">
            Sobre Nós
          </a>
        </nav>

        <div>
          <Button variant="accent" size="sm">
            Reservar Agora
          </Button>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section id="inicio" className="w-full max-w-7xl mx-auto px-6 pt-16 pb-20 flex flex-col items-center justify-center relative z-10">
        <div className="text-center max-w-4xl flex flex-col items-center gap-6">
          {/* Badge Neumorphic */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-theme-bg-soft border border-theme-border/40 text-theme-accent text-xs font-semibold tracking-wider uppercase shadow-neumorphic-in-sm select-none"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Um novo conceito em manicure & pedicure
          </motion.div>

          {/* Título Animado Caractere por Caractere */}
          <AnimatedTitle
            text="A arte de esculpir sua beleza em detalhes"
            tag="h1"
            className="font-serif text-4xl sm:text-7xl font-bold tracking-tight text-theme-text leading-[1.08] max-w-3xl"
          />

          {/* Subtítulo com Fade-In suave */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="font-sans text-sm sm:text-base text-theme-text/80 max-w-xl leading-relaxed"
          >
            Combine alta tecnologia em modelagem 3D, uma paleta luxuosa e profissionais de elite para criar uma experiência única de autocuidado.
          </motion.p>

          {/* Botões de Ação */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.8 }}
            className="flex flex-wrap items-center justify-center gap-6 mt-4"
          >
            <Button variant="accent" className="gap-2">
              Iniciar Agendamento
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="glass" onClick={() => document.getElementById("estudio3d")?.scrollIntoView({ behavior: "smooth" })}>
              Explorar Estúdio 3D
            </Button>
          </motion.div>
        </div>

        {/* Elemento de Hero Flutuante: Grande Logotipo de Detalhe com Pulsação */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 0.08, scale: 1 }}
          transition={{ delay: 1.2, duration: 1.2 }}
          className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        >
          <LogoEagle size={450} />
        </motion.div>
      </section>

      {/* 3. Seção Diferenciais (Scrollytelling com Cards Isométricos 3D) */}
      <section id="servicos" className="w-full bg-theme-bg-soft/40 py-24 border-y border-theme-border/20 relative z-10">
        <div className="w-full max-w-7xl mx-auto px-6">
          
          <div className="flex flex-col items-center text-center gap-4 mb-16">
            <span className="font-sans text-xs font-bold uppercase tracking-widest text-theme-accent">
              Diferenciais Exclusivos
            </span>
            <AnimatedTitle
              text="Por que escolher o Espaço Eagle?"
              tag="h2"
              className="font-serif text-3xl sm:text-5xl font-bold text-theme-text"
            />
          </div>

          {/* Grid de Diferenciais com Cards 3D Tilt */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-10%" }}
              variants={revealVariants}
            >
              <Card variant="neumorphic" tilt hoverScale className="flex flex-col gap-5 h-full">
                <div className="w-12 h-12 rounded-2xl bg-theme-bg shadow-neumorphic-in flex items-center justify-center text-theme-accent">
                  <Award className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-bold text-theme-text">Curadoria Artística</h3>
                <p className="text-xs sm:text-sm text-theme-text/80 leading-relaxed">
                  Nossas profissionais são formadas nas técnicas de simetria e visagismo de unhas, criando formatos que combinam perfeitamente com sua anatomia.
                </p>
              </Card>
            </motion.div>

            {/* Card 2 */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-10%" }}
              variants={revealVariants}
            >
              <Card variant="glass" tilt hoverScale className="flex flex-col gap-5 h-full">
                <div className="w-12 h-12 rounded-2xl bg-[rgba(255,255,255,0.6)] border border-white/60 flex items-center justify-center text-theme-accent">
                  <Compass className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-bold text-theme-text">Tecnologia Virtual</h3>
                <p className="text-xs sm:text-sm text-theme-text/80 leading-relaxed">
                  Elimine dúvidas sobre formatos e cores com nosso simulador WebGL tridimensional, projetado para uma visualização fidedigna de cada detalhe.
                </p>
              </Card>
            </motion.div>

            {/* Card 3 */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-10%" }}
              variants={revealVariants}
            >
              <Card variant="neumorphic" tilt hoverScale className="flex flex-col gap-5 h-full">
                <div className="w-12 h-12 rounded-2xl bg-theme-bg shadow-neumorphic-in flex items-center justify-center text-theme-accent">
                  <Calendar className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl font-bold text-theme-text">Agendamento em 45s</h3>
                <p className="text-xs sm:text-sm text-theme-text/80 leading-relaxed">
                  Uma jornada digital simplificada em 3 etapas integradas. Sem telefonemas, sem fricção, tudo resolvido de maneira instantânea.
                </p>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Seção Estúdio 3D (Simulador de Unhas Interativo) */}
      <section id="estudio3d" className="w-full py-24 relative z-10">
        <div className="w-full max-w-7xl mx-auto px-6">
          <div className="flex flex-col items-center text-center gap-4 mb-16 max-w-2xl mx-auto">
            <span className="font-sans text-xs font-bold uppercase tracking-widest text-theme-accent">
              Simulador Imersivo WebGL
            </span>
            <AnimatedTitle
              text="Explore o Estúdio 3D"
              tag="h2"
              className="font-serif text-3xl sm:text-5xl font-bold text-theme-text"
            />
            <p className="font-sans text-xs sm:text-sm text-theme-text/75 leading-relaxed mt-2">
              Escolha diferentes extensões de formato e cores cromadas ou matte para customizar a malha tridimensional da mão virtual e descobrir o seu estilo ideal.
            </p>
          </div>

          {/* O Visualizador 3D Integrado */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-5%" }}
            variants={revealVariants}
            className="w-full"
          >
            <NailCustomizer3D />
          </motion.div>
        </div>
      </section>

      {/* 5. Seção Galeria / Conceito (Transições de Scroll) */}
      <section id="sobre" className="w-full bg-[#FFF5F7]/30 py-24 border-t border-theme-border/20 relative z-10">
        <div className="w-full max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="font-sans text-xs font-bold uppercase tracking-widest text-theme-accent">
              Nosso Manifesto
            </span>
            <AnimatedTitle
              text="Onde o luxo encontra a precisão"
              tag="h2"
              className="font-serif text-3xl sm:text-5xl font-bold text-theme-text leading-tight"
            />
            <p className="font-sans text-sm text-theme-text/80 leading-relaxed">
              No Eagle, acreditamos que manicure e pedicure não são apenas procedimentos de estética, mas rituais de design e cuidado pessoal. Unimos os melhores esmaltes importados com técnicas de esculpimento de alta precisão em um ambiente neumórfico relaxante e sofisticado.
            </p>

            {/* Quadro de Depoimento Minimalista */}
            <Card variant="glass" className="p-5 flex items-start gap-4 mt-2">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1 text-[#D4AF37]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="font-sans text-xs sm:text-sm text-theme-text/90 italic leading-relaxed">
                  "O visualizador 3D facilitou muito a escolha do formato stiletto. O atendimento foi impecável e o salão é extremamente lindo e higiênico!"
                </p>
                <span className="font-sans text-xs font-semibold text-theme-text/70 mt-1">
                  — Beatriz Albuquerque, Cliente Premium
                </span>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            {/* Imagem Placeholder 1 simulada por cards neumórficos artísticos */}
            <motion.div
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="aspect-square rounded-[32px] bg-theme-bg shadow-neumorphic-out border border-[#FAFAFA] flex flex-col items-center justify-center text-center p-6 text-theme-muted hover:text-theme-accent transition-all duration-300"
            >
              <LogoEagle size={80} />
              <span className="font-serif text-sm font-semibold mt-4 text-theme-text">Cuidado Rígido</span>
            </motion.div>

            <motion.div
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 300, delay: 0.1 }}
              className="aspect-square rounded-[32px] bg-theme-bg shadow-neumorphic-out border border-[#FAFAFA] flex flex-col items-center justify-center text-center p-6 text-theme-muted hover:text-theme-accent transition-all duration-300 mt-8"
            >
              <div className="w-16 h-16 rounded-full bg-theme-bg shadow-neumorphic-in flex items-center justify-center text-theme-accent">
                <Sparkles className="w-6 h-6" />
              </div>
              <span className="font-serif text-sm font-semibold mt-4 text-theme-text">Estilo Exclusivo</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 6. Footer Premium */}
      <footer className="w-full bg-theme-bg py-16 border-t border-theme-border/20 relative z-10">
        <div className="w-full max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <LogoEagle size={42} />
            <span className="font-serif text-lg font-bold tracking-widest text-theme-text uppercase">
              Eagle
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-8 font-sans text-xs font-semibold text-theme-text/80">
            <a href="#inicio" className="hover:text-theme-accent transition-colors">Início</a>
            <a href="#servicos" className="hover:text-theme-accent transition-colors">Diferenciais</a>
            <a href="#estudio3d" className="hover:text-theme-accent transition-colors">Estúdio 3D</a>
            <a href="#sobre" className="hover:text-theme-accent transition-colors">Manifesto</a>
          </div>

          <div className="font-sans text-[11px] text-theme-text/60">
            &copy; {new Date().getFullYear()} Eagle Premium. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}
