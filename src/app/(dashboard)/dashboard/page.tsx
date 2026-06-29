"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { AmbientBg } from "@/components/ui/ambient-bg";
import { LogoEagle } from "@/components/ui/logo-eagle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DashboardSkeleton } from "@/components/ui/dashboard-skeleton";
import { AnimatedTitle } from "@/components/ui/animated-title";
import {
  Calendar,
  Clock,
  User,
  Star,
  CheckCircle,
  AlertTriangle,
  Gift,
  Plus,
  LogOut,
  X,
  MessageSquarePlus,
} from "lucide-react";

interface Agendamento {
  id: string;
  servicoNome: string;
  profissionalNome: string;
  profissionalColor: string;
  data: string; // YYYY-MM-DD
  hora: string; // HH:MM
  preco: number;
  podeCancelar: boolean; // Simulado com base na regra de 24h
}

interface VisitaPassada {
  id: string;
  servicoNome: string;
  profissionalNome: string;
  data: string;
  avaliado: boolean;
}

export default function CustomerDashboard() {
  const [loading, setLoading] = useState<boolean>(true);
  const [toastMsg, setToastMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Mocks dos próximos agendamentos (um com mais de 24h e um com menos de 24h)
  const [proximosAgendamentos, setProximosAgendamentos] = useState<Agendamento[]>([
    {
      id: "bk-101",
      servicoNome: "Alongamento em Fibra de Vidro",
      profissionalNome: "Caroline Souza",
      profissionalColor: "#FF2E93",
      data: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // Daqui a 2 dias
      hora: "14:00",
      preco: 240.0,
      podeCancelar: true, // Mais de 24h
    },
    {
      id: "bk-102",
      servicoNome: "SPA Pedicure Completo",
      profissionalNome: "Mariana Silva",
      profissionalColor: "#E0115F",
      data: new Date().toISOString().split("T")[0], // Hoje
      hora: "11:00",
      preco: 140.0,
      podeCancelar: false, // Menos de 24h (Bloqueado)
    },
  ]);

  // Mocks do histórico de visitas passadas
  const [historicoVisitas, setHistoricoVisitas] = useState<VisitaPassada[]>([
    { id: "h-01", servicoNome: "Manicure Clássica Premium", profissionalNome: "Mariana Silva", data: "18/06/2026", avaliado: true },
    { id: "h-02", servicoNome: "Esmaltação em Gel de Luxo", profissionalNome: "Caroline Souza", data: "04/06/2026", avaliado: false },
    { id: "h-03", servicoNome: "Manicure Clássica Premium", profissionalNome: "Gabriela Santos", data: "21/05/2026", avaliado: true },
  ]);

  // Estados do Modal de Avaliação
  const [showReviewModal, setShowReviewModal] = useState<boolean>(false);
  const [selectedVisitaId, setSelectedVisitaId] = useState<string | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);

  // Efeito para simular o carregamento do Dashboard
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  // Exibir toasts e ocultar automaticamente
  const triggerToast = (type: "success" | "error", text: string) => {
    setToastMsg({ type, text });
    setTimeout(() => {
      setToastMsg(null);
    }, 4000);
  };

  // Tratar a tentativa de cancelamento respeitando a regra de 24 horas
  const handleCancelBooking = (booking: Agendamento) => {
    if (!booking.podeCancelar) {
      triggerToast(
        "error",
        "Não é possível realizar cancelamentos com menos de 24h de antecedência. Entre em contato com a administração."
      );
      return;
    }

    // Se puder cancelar, removemos da lista (simulação)
    setProximosAgendamentos((prev) => prev.filter((item) => item.id !== booking.id));
    triggerToast("success", "Agendamento cancelado com sucesso. Reembolso processado.");
  };

  // Abrir modal de avaliação
  const openReviewDialog = (visitaId: string) => {
    setSelectedVisitaId(visitaId);
    setRating(5);
    setComment("");
    setShowReviewModal(true);
  };

  // Submeter avaliação
  const handleSubmitReview = async () => {
    if (!selectedVisitaId) return;

    setSubmittingReview(true);
    // Simular atraso de rede
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Atualiza histórico localmente
    setHistoricoVisitas((prev) =>
      prev.map((vis) => (vis.id === selectedVisitaId ? { ...vis, avaliado: true } : vis))
    );

    setSubmittingReview(false);
    setShowReviewModal(false);
    triggerToast("success", "Obrigado! Sua avaliação foi enviada com sucesso.");
  };

  // Variantes do Modal overlay e conteúdo
  const overlayVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const modalVariants: Variants = {
    hidden: { opacity: 0, scale: 0.9, y: 15 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { type: "spring", damping: 20, stiffness: 200 },
    },
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col bg-theme-bg overflow-x-hidden">
      <AmbientBg />

      {/* Renders Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20, x: "-50%" }}
            className={`fixed top-6 left-1/2 z-50 px-6 py-4 rounded-2xl shadow-xl border flex items-center gap-3 w-[90%] max-w-md ${
              toastMsg.type === "success"
                ? "bg-emerald-50 border-emerald-200/50 text-emerald-800"
                : "bg-red-50 border-red-200/50 text-red-800"
            }`}
          >
            {toastMsg.type === "success" ? (
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span className="font-sans text-xs sm:text-sm font-bold leading-relaxed">{toastMsg.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header do Painel */}
      <header className="w-full max-w-7xl mx-auto px-6 h-24 flex items-center justify-between z-20 relative">
        <a href="/" className="flex items-center gap-2.5">
          <LogoEagle size={42} />
          <span className="font-serif text-lg font-bold tracking-widest text-theme-text uppercase">
            Eagle
          </span>
        </a>

        <div className="flex items-center gap-4">
          <Button variant="glass" size="sm" onClick={() => (window.location.href = "/")}>
            Ir para Site
          </Button>
          <button
            onClick={() => (window.location.href = "/")}
            className="w-10 h-10 rounded-xl bg-theme-bg shadow-neumorphic-out border border-[#FAFAFA] hover:shadow-neumorphic-in flex items-center justify-center text-theme-text/70 hover:text-theme-accent transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 flex flex-col z-10 relative">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DashboardSkeleton />
            </motion.div>
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col gap-8"
            >
              {/* Resumo do Perfil e Boas Vindas */}
              <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-theme-border/20 pb-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-theme-bg shadow-neumorphic-in flex items-center justify-center font-serif text-2xl font-bold text-theme-accent border border-theme-border/20 select-none">
                    A
                  </div>
                  <div className="flex flex-col gap-1">
                    <AnimatedTitle
                      text="Olá, Ana Clara"
                      tag="h2"
                      className="font-serif text-2xl sm:text-3xl font-bold text-theme-text"
                    />
                    <p className="font-sans text-xs text-theme-text/75">
                      Membro do Clube Eagle • Nível Diamante
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Button variant="accent" className="gap-2" onClick={() => (window.location.href = "/agendamento")}>
                    <Plus className="w-4 h-4" />
                    Novo Agendamento
                  </Button>
                </div>
              </div>

              {/* Grid de Informações */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* 1. Lateral Esquerda: Clube de Fidelidade */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                  <Card variant="neumorphic" className="flex flex-col gap-5 p-6 h-full">
                    <div className="flex items-center gap-3 text-theme-accent">
                      <Gift className="w-6 h-6" />
                      <h3 className="font-serif text-lg font-bold text-theme-text">Clube Fidelidade</h3>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-theme-text">
                        <span>Progresso de Visitas</span>
                        <span className="text-theme-accent font-bold">7 de 10</span>
                      </div>
                      {/* Barra de Progresso Neumórfica */}
                      <div className="w-full h-3 rounded-full bg-theme-bg shadow-neumorphic-in border border-white overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-theme-accent to-theme-accent-hover transition-all duration-500"
                          style={{ width: "70%" }}
                        />
                      </div>
                    </div>

                    <p className="font-sans text-[11px] sm:text-xs text-theme-text/80 leading-relaxed bg-[#FFF5F7] p-4 rounded-2xl border border-[#FF2E93]/10">
                      Você está a **3 visitas** de ganhar uma esmaltação em gel de luxo inteiramente gratuita!
                    </p>
                  </Card>
                </div>

                {/* 2. Lateral Direita: Agendamentos e Histórico */}
                <div className="lg:col-span-8 flex flex-col gap-8">
                  {/* Seção Próximos Agendamentos */}
                  <div className="flex flex-col gap-4">
                    <h3 className="font-serif text-xl font-bold text-theme-text">Próximas Visitas</h3>
                    {proximosAgendamentos.length === 0 ? (
                      <div className="p-8 text-center rounded-[28px] bg-theme-bg-soft border border-theme-border/25 text-theme-text/60 text-xs">
                        Você não possui nenhum agendamento ativo.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {proximosAgendamentos.map((booking) => (
                          <Card
                            key={booking.id}
                            variant="neumorphic"
                            hoverScale
                            className="flex flex-col gap-4 relative overflow-hidden"
                          >
                            <div
                              className="absolute top-0 left-0 w-full h-1.5"
                              style={{ backgroundColor: booking.profissionalColor }}
                            />

                            <div className="flex flex-col gap-2">
                              <span className="font-mono text-[9px] uppercase tracking-widest text-theme-text/50">
                                {booking.id}
                              </span>
                              <h4 className="font-serif text-lg font-bold text-theme-text leading-snug">
                                {booking.servicoNome}
                              </h4>
                            </div>

                            <div className="flex flex-col gap-2 font-sans text-xs text-theme-text/90">
                              <div className="flex items-center gap-2">
                                <User className="w-3.5 h-3.5 text-theme-accent" />
                                <span>{booking.profissionalNome}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5 text-theme-accent" />
                                <span>{booking.data.split("-").reverse().join("/")}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="w-3.5 h-3.5 text-theme-accent" />
                                <span>{booking.hora}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mt-4 border-t border-theme-border/20 pt-4">
                              <button className="py-2.5 rounded-xl bg-theme-bg shadow-neumorphic-out border border-[#FAFAFA] hover:shadow-neumorphic-in text-theme-text font-sans text-[11px] sm:text-xs font-semibold cursor-pointer select-none transition-all duration-300">
                                Remarcar
                              </button>
                              <button
                                onClick={() => handleCancelBooking(booking)}
                                className={`py-2.5 rounded-xl font-sans text-[11px] sm:text-xs font-semibold border transition-all duration-300 cursor-pointer select-none ${
                                  booking.podeCancelar
                                    ? "bg-red-50/50 border-red-200 text-red-600 hover:bg-red-50"
                                    : "bg-theme-bg border-transparent text-theme-text/40 shadow-neumorphic-in cursor-not-allowed"
                                }`}
                              >
                                Cancelar
                              </button>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Seção Histórico de Visitas */}
                  <div className="flex flex-col gap-4">
                    <h3 className="font-serif text-xl font-bold text-theme-text">Histórico de Atendimentos</h3>
                    <Card variant="glass" className="p-0 overflow-hidden">
                      <div className="w-full overflow-x-auto">
                        <table className="w-full text-left border-collapse font-sans text-xs sm:text-sm text-theme-text">
                          <thead>
                            <tr className="bg-theme-bg-soft/50 border-b border-theme-border/20">
                              <th className="p-4 font-bold text-theme-text/80">Serviço</th>
                              <th className="p-4 font-bold text-theme-text/80">Profissional</th>
                              <th className="p-4 font-bold text-theme-text/80">Data</th>
                              <th className="p-4 font-bold text-theme-text/80 text-right">Avaliação</th>
                            </tr>
                          </thead>
                          <tbody>
                            {historicoVisitas.map((vis) => (
                              <tr
                                key={vis.id}
                                className="border-b border-theme-border/10 last:border-0 hover:bg-[#FFF5F7]/30 transition-colors"
                              >
                                <td className="p-4 font-semibold">{vis.servicoNome}</td>
                                <td className="p-4 text-theme-text/80">{vis.profissionalNome}</td>
                                <td className="p-4 text-theme-text/70">{vis.data}</td>
                                <td className="p-4 text-right">
                                  {vis.avaliado ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-xs">
                                      <CheckCircle className="w-3.5 h-3.5" />
                                      Avaliado
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => openReviewDialog(vis.id)}
                                      className="py-1.5 px-3 rounded-lg bg-theme-accent hover:bg-theme-accent-hover text-white text-[10px] sm:text-xs font-bold shadow-sm cursor-pointer select-none transition-all flex items-center gap-1.5 ml-auto"
                                    >
                                      <MessageSquarePlus className="w-3.5 h-3.5" />
                                      Avaliar
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </Card>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modal Dialog de Avaliação (Glassmorphism & Neumorphism) */}
      <AnimatePresence>
        {showReviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            {/* Backdrop com desfoque */}
            <motion.div
              variants={overlayVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={() => setShowReviewModal(false)}
              className="absolute inset-0 bg-theme-text/25 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="relative w-full max-w-md p-8 rounded-[32px] bg-theme-bg border border-[#FAFAFA] shadow-2xl flex flex-col gap-6 z-10"
            >
              {/* Botão de Fechar */}
              <button
                onClick={() => setShowReviewModal(false)}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-theme-bg shadow-neumorphic-out border border-[#FAFAFA] hover:shadow-neumorphic-in flex items-center justify-center text-theme-text/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-col gap-1.5">
                <h4 className="font-serif text-2xl font-bold text-theme-text">Avalie seu Atendimento</h4>
                <p className="font-sans text-xs text-theme-text/75 leading-relaxed">
                  Sua opinião ajuda a manter a excelência artística do nosso salão.
                </p>
              </div>

              <hr className="border-theme-border/20" />

              {/* Escolha das Estrelas */}
              <div className="flex flex-col items-center gap-2">
                <span className="font-sans text-xs font-semibold text-theme-text/75 uppercase tracking-wider">
                  Sua Nota
                </span>
                <div className="flex items-center gap-2 text-2xl">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="cursor-pointer transition-transform hover:scale-125 duration-200"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          star <= rating
                            ? "text-[#D4AF37] fill-[#D4AF37]"
                            : "text-theme-muted/40 fill-transparent"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comentário Textarea */}
              <div className="flex flex-col gap-2">
                <label className="font-sans text-xs font-semibold text-theme-text/80 uppercase tracking-wider">
                  Sua Experiência
                </label>
                <textarea
                  rows={3}
                  placeholder="Escreva sobre a cutilagem, decoração, formato de unha ou o ambiente..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full p-4 rounded-xl border border-theme-border/30 font-sans text-sm focus:outline-none focus:ring-2 focus:ring-theme-accent text-theme-text bg-[#FAFAFA]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mt-2">
                <Button variant="glass" onClick={() => setShowReviewModal(false)}>
                  Cancelar
                </Button>
                <Button variant="accent" disabled={submittingReview} onClick={handleSubmitReview}>
                  {submittingReview ? "Enviando..." : "Enviar Nota"}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="w-full text-center py-6 border-t border-theme-border/20 text-xs text-theme-text/60 z-10">
        &copy; {new Date().getFullYear()} Eagle Premium. Todos os direitos reservados.
      </footer>
    </div>
  );
}
