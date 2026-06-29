"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { LogoEagle } from "@/components/ui/logo-eagle";
import { AmbientBg } from "@/components/ui/ambient-bg";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NailCustomizer3D } from "@/components/ui/nail-customizer-3d";
import { AnimatedTitle } from "@/components/ui/animated-title";
import { getServicos, getProfissionais, Servico, Profissional } from "@/actions/data";
import { createBookingAction } from "@/actions/booking";
import { createClient } from "@/lib/supabase/client";
import { RealtimeChannel } from "@supabase/supabase-js";
import {
  Sparkles,
  Calendar as CalendarIcon,
  Clock,
  User as UserIcon,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Users,
} from "lucide-react";

// Lista de horários disponíveis no salão
const TIME_SLOTS = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00"];

export default function BookingPage() {
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successBookingId, setSuccessBookingId] = useState<string | null>(null);

  // Estados dos dados carregados
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [profissionais, setProfissionais] = useState<Profissional[]>([]);

  // Estados das escolhas do agendamento
  const [selectedServico, setSelectedServico] = useState<Servico | null>(null);
  const [selectedProfissional, setSelectedProfissional] = useState<Profissional | null>(null);
  const [selectedData, setSelectedData] = useState<string>("");
  const [selectedHora, setSelectedHora] = useState<string>("");
  const [observacoes, setObservacoes] = useState<string>("");

  // Estado colaborativo de tempo real (outros usuários ativos)
  const [activeWatchers, setActiveWatchers] = useState<Record<string, number>>({});

  // Carregar dados iniciais das Server Actions
  useEffect(() => {
    async function loadData() {
      try {
        const [servRes, profRes] = await Promise.all([getServicos(), getProfissionais()]);
        if (servRes.success && servRes.data) setServicos(servRes.data);
        if (profRes.success && profRes.data) setProfissionais(profRes.data);
      } catch (err) {
        setErrorMsg("Erro ao carregar dados do salão. Tente novamente.");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Orquestração de tempo real (Supabase Realtime + Simulador Inteligente)
  useEffect(() => {
    // Se o Supabase Realtime estiver configurado, tentamos assinar um canal broadcast
    const supabase = createClient();
    const isConfigured =
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://placeholder-url.supabase.co";

    let channel: RealtimeChannel | undefined;

    if (isConfigured) {
      channel = supabase.channel("collaborative-slots", {
        config: { broadcast: { self: false } },
      });

      // Escutar se outra pessoa visualiza um horário específico
      channel
        .on("broadcast", { event: "viewing-slot" }, ({ payload }: { payload: { date: string; proId: string; time: string; count: number } }) => {
          if (payload.date === selectedData && payload.proId === selectedProfissional?.id) {
            setActiveWatchers((prev) => ({
              ...prev,
              [payload.time]: payload.count,
            }));
          }
        })
        .subscribe();
    }

    // SIMULADOR INTELIGENTE (Garante animações colaborativas em tempo real visíveis no preview local)
    // Simula de forma pseudo-aleatória outros avatares visualizando horários
    const simulatorInterval = setInterval(() => {
      if (step === 3 && selectedData && selectedProfissional) {
        // Escolher aleatoriamente 1 ou 2 slots para mostrar atividade concorrente
        const randomSlot = TIME_SLOTS[Math.floor(Math.random() * TIME_SLOTS.length)];
        const randomCount = Math.floor(Math.random() * 2) + 1; // 1 ou 2 usuários concorrentes

        setActiveWatchers((prev) => {
          // Limpa estados antigos e injeta o novo simulado
          const cleaned = { ...prev };
          Object.keys(cleaned).forEach((key) => {
            if (Math.random() > 0.6) delete cleaned[key];
          });
          return {
            ...cleaned,
            [randomSlot]: randomCount,
          };
        });

        // Se o Supabase estiver configurado, enviamos nossa própria presença de visualização
        if (isConfigured && channel) {
          channel.send({
            type: "broadcast",
            event: "viewing-slot",
            payload: {
              date: selectedData,
              proId: selectedProfissional.id,
              time: selectedHora || randomSlot,
              count: 1,
            },
          });
        }
      }
    }, 4000);

    return () => {
      clearInterval(simulatorInterval);
      if (isConfigured && channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [step, selectedData, selectedProfissional, selectedHora]);

  // Função para lidar com a submissão de agendamento (chamando Server Action atômica)
  const handleConfirmBooking = async () => {
    if (!selectedServico || !selectedProfissional || !selectedData || !selectedHora) {
      setErrorMsg("Preencha todos os dados obrigatórios.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await createBookingAction({
        clienteId: "user-client-id-uuid-placeholder", // Tratado como mock/session no backend
        profissionalId: selectedProfissional.id,
        servicoId: selectedServico.id,
        data: selectedData,
        horaInicio: selectedHora,
        observacoes,
      });

      if (res.success && res.bookingId) {
        setSuccessBookingId(res.bookingId);
        setStep(4); // Vai para etapa de sucesso
      } else {
        setErrorMsg(res.error || "Ocorreu um erro inesperado. Escolha outro horário.");
      }
    } catch (err) {
      setErrorMsg("Falha na rede. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  // Variantes de transição dos passos (Linear e Suave - Slide Horizontal)
  const stepVariants: Variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: "tween", duration: 0.35, ease: "easeInOut" },
        opacity: { duration: 0.3 },
      },
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -100 : 100,
      opacity: 0,
      transition: {
        x: { type: "tween", duration: 0.35, ease: "easeInOut" },
        opacity: { duration: 0.25 },
      },
    }),
  };

  // Direção da transição com base na navegação de passos
  const [direction, setDirection] = useState<number>(1);
  const changeStep = (nextStep: number) => {
    setDirection(nextStep > step ? 1 : -1);
    setStep(nextStep);
  };

  // Obter data de hoje em formato YYYY-MM-DD para o input
  const getMinDate = () => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, "0");
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const yyyy = today.getFullYear();
    return `${yyyy}-${mm}-${dd}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-theme-bg">
        <AmbientBg />
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 animate-spin text-theme-accent" />
          <span className="font-sans text-sm font-semibold text-theme-text/80">Carregando Estúdio de Agendamento...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full flex flex-col bg-theme-bg overflow-x-hidden">
      <AmbientBg />

      {/* Header Fino */}
      <header className="w-full max-w-6xl mx-auto px-6 h-20 flex items-center justify-between z-20 relative">
        <a href="/" className="flex items-center gap-2.5">
          <LogoEagle size={38} />
          <span className="font-serif text-base font-bold tracking-widest text-theme-text uppercase">
            Eagle
          </span>
        </a>
        <div className="flex items-center gap-2 text-xs font-semibold text-theme-text/75">
          <span>Passo {step < 4 ? step : 3} de 3</span>
          <div className="w-20 h-1.5 rounded-full bg-theme-border/40 overflow-hidden">
            <div
              className="h-full bg-theme-accent transition-all duration-300"
              style={{ width: `${step === 4 ? 100 : (step / 3) * 100}%` }}
            />
          </div>
        </div>
      </header>

      {/* Grid Principal do Agendamento */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-8 flex flex-col z-10 relative">
        
        {/* Banner de Erro Reativo */}
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200/50 text-red-800 text-xs sm:text-sm font-semibold flex items-center gap-3"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </motion.div>
        )}

        <div className="flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait" custom={direction}>
            {/* ETAPA 1: SELEÇÃO DE SERVIÇO */}
            {step === 1 && (
              <motion.div
                key="step1"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="flex flex-col gap-8"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-sans text-xs font-bold uppercase tracking-widest text-theme-accent flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    Etapa 1
                  </span>
                  <AnimatedTitle text="Selecione o Serviço Ideal" className="font-serif text-3xl sm:text-5xl font-bold text-theme-text" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Grid de Serviços */}
                  <div className="lg:col-span-6 grid grid-cols-1 gap-4">
                    {servicos.map((serv) => (
                      <Card
                        key={serv.id}
                        variant={selectedServico?.id === serv.id ? "neumorphic" : "default"}
                        hoverScale
                        onClick={() => setSelectedServico(serv)}
                        className={`cursor-pointer transition-all duration-300 ${
                          selectedServico?.id === serv.id
                            ? "border-theme-accent/20 shadow-neumorphic-in"
                            : "border-transparent"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex flex-col gap-1">
                            <h3 className="font-serif text-lg font-bold text-theme-text">{serv.nome}</h3>
                            <p className="font-sans text-xs text-theme-text/75 leading-relaxed">{serv.descricao}</p>
                            <div className="flex items-center gap-4 text-xs font-semibold text-theme-text/90 mt-2">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-theme-accent" />
                                {serv.duracao_minutos} min
                              </span>
                              <span className="text-theme-accent">
                                R$ {Number(serv.preco).toFixed(2)}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center justify-center">
                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                              selectedServico?.id === serv.id
                                ? "border-theme-accent bg-theme-accent text-white"
                                : "border-theme-border"
                            }`}>
                              {selectedServico?.id === serv.id && <span className="text-[10px]">✓</span>}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>

                  {/* Estúdio 3D integrado de apoio lateral */}
                  <div className="lg:col-span-6 flex flex-col gap-4">
                    <NailCustomizer3D />
                  </div>
                </div>

                {/* Barra de Navegação Inferior */}
                <div className="flex justify-end mt-4">
                  <Button
                    variant="accent"
                    disabled={!selectedServico}
                    className="gap-2"
                    onClick={() => changeStep(2)}
                  >
                    Próximo Passo
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* ETAPA 2: ESCOLHA DE PROFISSIONAL */}
            {step === 2 && (
              <motion.div
                key="step2"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="flex flex-col gap-8"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-sans text-xs font-bold uppercase tracking-widest text-theme-accent flex items-center gap-2">
                    <UserIcon className="w-4 h-4" />
                    Etapa 2
                  </span>
                  <AnimatedTitle text="Escolha a Profissional" className="font-serif text-3xl sm:text-5xl font-bold text-theme-text" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {profissionais.map((prof) => (
                    <Card
                      key={prof.id}
                      variant={selectedProfissional?.id === prof.id ? "neumorphic" : "default"}
                      tilt
                      hoverScale
                      onClick={() => setSelectedProfissional(prof)}
                      className={`cursor-pointer flex flex-col gap-4 transition-all duration-300 ${
                        selectedProfissional?.id === prof.id
                          ? "border-theme-accent/20 shadow-neumorphic-in"
                          : "border-transparent"
                      }`}
                    >
                      <div className="w-14 h-14 rounded-2xl bg-theme-bg shadow-neumorphic-in flex items-center justify-center relative overflow-hidden">
                        <span className="font-serif text-lg font-bold" style={{ color: prof.cor_identificacao }}>
                          {prof.nome[0]}
                        </span>
                        <div
                          className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white"
                          style={{ backgroundColor: prof.cor_identificacao }}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <h3 className="font-serif text-lg font-bold text-theme-text">{prof.nome}</h3>
                        <p className="font-sans text-xs text-theme-text/75 leading-relaxed">{prof.biografia}</p>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Barra de Navegação Inferior */}
                <div className="flex justify-between mt-4">
                  <Button variant="glass" className="gap-2" onClick={() => changeStep(1)}>
                    <ArrowLeft className="w-4 h-4" />
                    Voltar
                  </Button>
                  <Button
                    variant="accent"
                    disabled={!selectedProfissional}
                    className="gap-2"
                    onClick={() => changeStep(3)}
                  >
                    Próximo Passo
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* ETAPA 3: DATA, HORÁRIO E CONFIRMAÇÃO */}
            {step === 3 && (
              <motion.div
                key="step3"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="flex flex-col gap-8"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-sans text-xs font-bold uppercase tracking-widest text-theme-accent flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4" />
                    Etapa 3
                  </span>
                  <AnimatedTitle text="Defina Data e Horário" className="font-serif text-3xl sm:text-5xl font-bold text-theme-text" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Calendário Simplificado e Inputs */}
                  <div className="lg:col-span-5 flex flex-col gap-6 p-6 rounded-[28px] bg-white border border-theme-border/40 shadow-sm">
                    <div className="flex flex-col gap-2">
                      <label className="font-sans text-xs font-semibold text-theme-text/80 uppercase tracking-wider">
                        Selecione a Data
                      </label>
                      <input
                        type="date"
                        min={getMinDate()}
                        value={selectedData}
                        onChange={(e) => setSelectedData(e.target.value)}
                        className="w-full p-4 rounded-xl border border-theme-border/30 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-theme-accent text-theme-text bg-[#FAFAFA]"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="font-sans text-xs font-semibold text-theme-text/80 uppercase tracking-wider">
                        Observações Especiais
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Ex: alergia a esmaltes específicos, preferência por cutilagem a seco..."
                        value={observacoes}
                        onChange={(e) => setObservacoes(e.target.value)}
                        className="w-full p-4 rounded-xl border border-theme-border/30 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-theme-accent text-theme-text bg-[#FAFAFA]"
                      />
                    </div>
                  </div>

                  {/* Grid de Horários e Avatares Colaborativos */}
                  <div className="lg:col-span-7 flex flex-col gap-4">
                    <span className="font-sans text-xs font-semibold text-theme-text/80 uppercase tracking-wider">
                      Horários Disponíveis
                    </span>

                    {!selectedData ? (
                      <div className="p-8 text-center rounded-[28px] bg-theme-bg-soft border border-theme-border/30 text-theme-text/60 text-xs">
                        Selecione uma data para exibir os horários.
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                        {TIME_SLOTS.map((time) => {
                          const watchersCount = activeWatchers[time] || 0;
                          return (
                            <div key={time} className="relative group">
                              <button
                                onClick={() => setSelectedHora(time)}
                                className={`w-full py-4 rounded-2xl font-sans text-xs sm:text-sm font-bold border transition-all duration-300 relative cursor-pointer select-none ${
                                  selectedHora === time
                                    ? "bg-theme-bg shadow-neumorphic-in text-theme-accent border-theme-accent/20"
                                    : "bg-theme-bg shadow-neumorphic-out border-transparent text-theme-text hover:shadow-neumorphic-in"
                                }`}
                              >
                                {time}
                              </button>

                              {/* Animação Colaborativa: Avatares flutuantes demonstrando concorrência (Realtime) */}
                              <AnimatePresence>
                                {watchersCount > 0 && (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.7, y: 5 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.7, y: 5 }}
                                    className="absolute -top-2.5 -right-2 z-10 flex items-center justify-center gap-1.5 px-2 py-1 rounded-full bg-theme-accent text-white text-[9px] font-extrabold shadow-md animate-pulse border border-white/20 select-none pointer-events-none"
                                  >
                                    <Users className="w-2.5 h-2.5" />
                                    <span>{watchersCount}</span>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Barra de Navegação Inferior */}
                <div className="flex justify-between mt-4">
                  <Button variant="glass" className="gap-2" onClick={() => changeStep(2)}>
                    <ArrowLeft className="w-4 h-4" />
                    Voltar
                  </Button>
                  <Button
                    variant="accent"
                    disabled={submitting || !selectedData || !selectedHora}
                    className="gap-2"
                    onClick={handleConfirmBooking}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Finalizando...
                      </>
                    ) : (
                      <>
                        Confirmar Reserva
                        <CheckCircle className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            )}

            {/* ETAPA 4: CONFIRMAÇÃO DE SUCESSO */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-2xl mx-auto w-full text-center py-12 px-6 flex flex-col items-center gap-6"
              >
                <div className="w-20 h-20 rounded-full bg-[#FFF5F7] border border-[#FF2E93]/20 shadow-neumorphic-in flex items-center justify-center text-theme-accent">
                  <CheckCircle className="w-10 h-10 animate-bounce" />
                </div>

                <div className="flex flex-col gap-2">
                  <AnimatedTitle text="Reserva Confirmada!" tag="h2" className="font-serif text-3xl sm:text-5xl font-bold text-theme-text" />
                  <p className="font-sans text-sm text-theme-text/80 max-w-md mx-auto leading-relaxed mt-2">
                    Sua experiência foi agendada com sucesso. Um lembrete com detalhes e link de cancelamento de 24h foi enviado.
                  </p>
                </div>

                {/* Resumo do Agendamento */}
                <Card variant="neumorphic" className="w-full flex flex-col gap-4 text-left p-6 mt-4">
                  <h4 className="font-serif text-base font-bold text-theme-text border-b border-theme-border/20 pb-2">
                    Resumo do Atendimento
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans text-xs sm:text-sm text-theme-text">
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-theme-text/50 uppercase tracking-wider text-[10px]">Serviço</span>
                      <span className="font-bold">{selectedServico?.nome}</span>
                      <span className="text-theme-text/70">{selectedServico?.duracao_minutos} min - R$ {Number(selectedServico?.preco).toFixed(2)}</span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-theme-text/50 uppercase tracking-wider text-[10px]">Profissional</span>
                      <span className="font-bold">{selectedProfissional?.nome}</span>
                      <span className="text-theme-text/70">{selectedProfissional?.biografia}</span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-theme-text/50 uppercase tracking-wider text-[10px]">Data & Horário</span>
                      <span className="font-bold">{selectedData.split("-").reverse().join("/")}</span>
                      <span className="text-theme-accent font-bold">às {selectedHora}</span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-theme-text/50 uppercase tracking-wider text-[10px]">Identificador da Reserva</span>
                      <span className="font-mono text-[10px] break-all select-all font-bold text-theme-text/75">{successBookingId}</span>
                    </div>
                  </div>
                </Card>

                <div className="flex gap-4 mt-6">
                  <Button variant="accent" onClick={() => window.location.href = "/"}>
                    Ir para Home
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Fino */}
      <footer className="w-full text-center py-4 border-t border-theme-border/20 text-[10px] text-theme-text/55 z-10">
        &copy; {new Date().getFullYear()} Eagle Premium. Todos os direitos reservados.
      </footer>
    </div>
  );
}
