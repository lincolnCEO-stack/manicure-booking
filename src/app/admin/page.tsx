"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { AmbientBg } from "@/components/ui/ambient-bg";
import { LogoEagle } from "@/components/ui/logo-eagle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import {
  TrendingUp,
  Calendar,
  Users,
  Briefcase,
  History,
  DollarSign,
  Percent,
  UserCheck,
  CheckCircle,
  AlertTriangle,
  X,
  Edit2,
  Trash2,
  Plus,
  Save,
  Clock,
} from "lucide-react";

// interfaces
interface ServiceAdmin {
  id: string;
  nome: string;
  duracao: number;
  preco: number;
  descricao: string;
  ativo: boolean;
}

interface ProfessionalAdmin {
  id: string;
  nome: string;
  cor: string;
  horaInicio: string;
  horaFim: string;
  almocoInicio: string;
  almocoFim: string;
}

interface LogEntry {
  id: string;
  data: string;
  usuario: string;
  acao: string;
  ip: string;
  detalhes: string;
}

// Mocks de dados financeiros do ERP
const billingData = [
  { name: "Seg", valor: 1200 },
  { name: "Ter", valor: 1800 },
  { name: "Qua", valor: 1400 },
  { name: "Qui", valor: 2100 },
  { name: "Sex", valor: 2800 },
  { name: "Sab", valor: 3500 },
  { name: "Dom", valor: 800 },
];

const professionalPerformance = [
  { name: "Mariana", atendimentos: 42, cor: "#E0115F" },
  { name: "Caroline", atendimentos: 35, cor: "#FF2E93" },
  { name: "Gabriela", atendimentos: 28, cor: "#4A373B" },
];

export default function AdminERPPage() {
  const [activeTab, setActiveTab] = useState<"kpis" | "calendar" | "staff" | "services" | "logs">("kpis");
  const [toastMsg, setToastMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // 1. Estado da Gestão de Serviços (CRUD)
  const [servicos, setServicos] = useState<ServiceAdmin[]>([
    { id: "s1", nome: "Manicure Clássica Premium", duracao: 40, preco: 75.0, descricao: "Cutilagem de alta precisão e esmaltação tradicional.", ativo: true },
    { id: "s2", nome: "Esmaltação em Gel de Luxo", duracao: 60, preco: 120.0, descricao: "Esmaltação resistente com brilho LED/UV.", ativo: true },
    { id: "s3", nome: "SPA Pedicure Completo", duracao: 70, preco: 140.0, descricao: "SPA de imersão e tratamento a laser.", ativo: true },
    { id: "s4", nome: "Alongamento em Fibra de Vidro", duracao: 120, preco: 240.0, descricao: "Escultura premium resistente e natural.", ativo: true },
  ]);
  const [showServiceModal, setShowServiceModal] = useState<boolean>(false);
  const [selectedService, setSelectedService] = useState<ServiceAdmin | null>(null);
  const [serviceForm, setServiceForm] = useState({ nome: "", duracao: 40, preco: 75, descricao: "", ativo: true });

  // 2. Estado de Horários dos Profissionais
  const [profissionais, setProfissionais] = useState<ProfessionalAdmin[]>([
    { id: "p1", nome: "Mariana Silva", cor: "#E0115F", horaInicio: "09:00", horaFim: "18:00", almocoInicio: "12:00", almocoFim: "13:00" },
    { id: "p2", nome: "Caroline Souza", cor: "#FF2E93", horaInicio: "09:00", horaFim: "18:00", almocoInicio: "12:00", almocoFim: "13:00" },
    { id: "p3", nome: "Gabriela Santos", cor: "#4A373B", horaInicio: "08:00", horaFim: "17:00", almocoInicio: "13:00", almocoFim: "14:00" },
  ]);

  // 3. Estado de Logs de Auditoria
  const [logs] = useState<LogEntry[]>([
    { id: "l-01", data: "29/06/2026 09:35:12", usuario: "Ana Clara (Cliente)", acao: "Criou agendamento bk-101", ip: "189.120.45.8", detalhes: '{"servico": "Alongamento Fibra", "profissional": "Caroline"}' },
    { id: "l-02", data: "29/06/2026 09:12:05", usuario: "Mariana Silva (Profissional)", acao: "Bloqueou horário 10:00", ip: "177.89.21.144", detalhes: '{"motivo": "Consulta Médica"}' },
    { id: "l-03", data: "29/06/2026 08:45:33", usuario: "Admin", acao: "Atualizou preço do serviço s2", ip: "192.168.1.1", detalhes: '{"preco_antigo": 110.00, "preco_novo": 120.00}' },
    { id: "l-04", data: "28/06/2026 17:58:22", usuario: "Beatriz A. (Cliente)", acao: "Tentou cancelar bk-102 (Bloqueado)", ip: "189.120.45.10", detalhes: '{"erro": "Falta menos de 24h"}' },
  ]);

  // Mocks do Calendário Mestre
  const timeSlots = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
  const mockAppointments = [
    { proId: "p1", time: "11:00", cliente: "Ana Clara", servico: "SPA Pedicure" },
    { proId: "p2", time: "14:00", cliente: "Beatriz A.", servico: "Alongamento Fibra" },
    { proId: "p1", time: "15:00", cliente: "Juliana Lima", servico: "Manicure Clássica" },
    { proId: "p3", time: "09:00", cliente: "Carla Souza", servico: "Esmaltação Gel" },
  ];

  // Helper de Toast
  const triggerToast = (type: "success" | "error", text: string) => {
    setToastMsg({ type, text });
    setTimeout(() => setToastMsg(null), 4000);
  };

  // Salvar serviço (Criar ou Editar)
  const handleSaveService = () => {
    if (!serviceForm.nome || serviceForm.preco <= 0 || serviceForm.duracao <= 0) {
      triggerToast("error", "Preencha os campos obrigatórios corretamente.");
      return;
    }

    if (selectedService) {
      // Editar
      setServicos((prev) =>
        prev.map((s) => (s.id === selectedService.id ? { ...s, ...serviceForm } : s))
      );
      triggerToast("success", "Serviço atualizado no catálogo.");
    } else {
      // Criar
      const newService: ServiceAdmin = {
        id: `s${Date.now()}`,
        ...serviceForm,
      };
      setServicos((prev) => [...prev, newService]);
      triggerToast("success", "Novo serviço cadastrado com sucesso.");
    }
    setShowServiceModal(false);
    setSelectedService(null);
  };

  // Abrir Modal para criar
  const openCreateService = () => {
    setSelectedService(null);
    setServiceForm({ nome: "", duracao: 45, preco: 80, descricao: "", ativo: true });
    setShowServiceModal(true);
  };

  // Abrir Modal para editar
  const openEditService = (service: ServiceAdmin) => {
    setSelectedService(service);
    setServiceForm({
      nome: service.nome,
      duracao: service.duracao,
      preco: service.preco,
      descricao: service.descricao,
      ativo: service.ativo,
    });
    setShowServiceModal(true);
  };

  // Deletar serviço
  const handleDeleteService = (id: string) => {
    setServicos((prev) => prev.filter((s) => s.id !== id));
    triggerToast("success", "Serviço removido do catálogo.");
  };

  // Salvar Horários de Profissional
  const handleUpdateProfessionalHours = (id: string, updates: Partial<ProfessionalAdmin>) => {
    setProfissionais((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    triggerToast("success", "Escala de trabalho salva com sucesso.");
  };

  // Variantes do Modal overlay e conteúdo
  const overlayVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const modalVariants: Variants = {
    hidden: { opacity: 0, scale: 0.95, y: 10 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { type: "spring", damping: 20, stiffness: 200 },
    },
  };

  return (
    <div className="relative min-h-screen w-full flex bg-theme-bg overflow-hidden font-sans">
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

      {/* 1. Sidebar de Navegação */}
      <aside className="w-64 border-r border-theme-border/20 bg-white flex flex-col justify-between p-6 z-10 relative">
        <div className="flex flex-col gap-8">
          <div className="flex items-center gap-2.5">
            <LogoEagle size={38} />
            <span className="font-serif text-base font-bold tracking-widest text-theme-text uppercase">
              Eagle ERP
            </span>
          </div>

          <nav className="flex flex-col gap-2">
            <button
              onClick={() => setActiveTab("kpis")}
              className={`flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === "kpis"
                  ? "bg-theme-bg shadow-neumorphic-in text-theme-accent"
                  : "text-theme-text/80 hover:bg-theme-bg-soft"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Painel Geral</span>
            </button>

            <button
              onClick={() => setActiveTab("calendar")}
              className={`flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === "calendar"
                  ? "bg-theme-bg shadow-neumorphic-in text-theme-accent"
                  : "text-theme-text/80 hover:bg-theme-bg-soft"
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Calendário Mestre</span>
            </button>

            <button
              onClick={() => setActiveTab("staff")}
              className={`flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === "staff"
                  ? "bg-theme-bg shadow-neumorphic-in text-theme-accent"
                  : "text-theme-text/80 hover:bg-theme-bg-soft"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Escala Profissionais</span>
            </button>

            <button
              onClick={() => setActiveTab("services")}
              className={`flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === "services"
                  ? "bg-theme-bg shadow-neumorphic-in text-theme-accent"
                  : "text-theme-text/80 hover:bg-theme-bg-soft"
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>Catálogo de Serviços</span>
            </button>

            <button
              onClick={() => setActiveTab("logs")}
              className={`flex items-center gap-3 py-3 px-4 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                activeTab === "logs"
                  ? "bg-theme-bg shadow-neumorphic-in text-theme-accent"
                  : "text-theme-text/80 hover:bg-theme-bg-soft"
              }`}
            >
              <History className="w-4 h-4" />
              <span>Logs do Sistema</span>
            </button>
          </nav>
        </div>

        <div className="text-center font-sans text-[10px] text-theme-text/50">
          Versão de Produção 1.2
        </div>
      </aside>

      {/* 2. Área do Conteúdo Principal */}
      <main className="flex-1 overflow-y-auto p-8 z-10 relative flex flex-col gap-8">
        
        {/* Top Header */}
        <header className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-theme-text capitalize">
              {activeTab === "kpis"
                ? "Painel Financeiro"
                : activeTab === "calendar"
                ? "Agenda Integrada"
                : activeTab === "staff"
                ? "Escala de Horários"
                : activeTab === "services"
                ? "Catálogo de Serviços"
                : "Auditoria de Logs"}
            </h2>
            <p className="font-sans text-xs text-theme-text/75">
              Gestão de operações em tempo real • Modo Administrador
            </p>
          </div>
          <Button variant="glass" size="sm" onClick={() => (window.location.href = "/")}>
            Ir para Home
          </Button>
        </header>

        {/* Abas Dinâmicas */}
        <div className="flex-1 flex flex-col justify-start">
          <AnimatePresence mode="wait">
            
            {/* 1. ABA DE METRICAS E GRAFICOS */}
            {activeTab === "kpis" && (
              <motion.div
                key="kpis"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-8"
              >
                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
                  <Card variant="neumorphic" className="flex items-center gap-4 p-5">
                    <div className="w-10 h-10 rounded-xl bg-theme-bg shadow-neumorphic-in flex items-center justify-center text-theme-accent">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-sans text-[10px] font-semibold text-theme-text/50 uppercase tracking-wider">
                        Faturamento Mês
                      </span>
                      <span className="font-serif text-lg font-bold text-theme-text">R$ 14.820</span>
                    </div>
                  </Card>

                  <Card variant="neumorphic" className="flex items-center gap-4 p-5">
                    <div className="w-10 h-10 rounded-xl bg-theme-bg shadow-neumorphic-in flex items-center justify-center text-theme-accent">
                      <Percent className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-sans text-[10px] font-semibold text-theme-text/50 uppercase tracking-wider">
                        Ocupação Média
                      </span>
                      <span className="font-serif text-lg font-bold text-theme-text">78.5%</span>
                    </div>
                  </Card>

                  <Card variant="neumorphic" className="flex items-center gap-4 p-5">
                    <div className="w-10 h-10 rounded-xl bg-theme-bg shadow-neumorphic-in flex items-center justify-center text-theme-accent">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-sans text-[10px] font-semibold text-theme-text/50 uppercase tracking-wider">
                        Ticket Médio
                      </span>
                      <span className="font-serif text-lg font-bold text-theme-text">R$ 125.00</span>
                    </div>
                  </Card>

                  <Card variant="neumorphic" className="flex items-center gap-4 p-5">
                    <div className="w-10 h-10 rounded-xl bg-theme-bg shadow-neumorphic-in flex items-center justify-center text-theme-accent">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-sans text-[10px] font-semibold text-theme-text/50 uppercase tracking-wider">
                        Clientes Ativos
                      </span>
                      <span className="font-serif text-lg font-bold text-theme-text">182</span>
                    </div>
                  </Card>
                </div>

                {/* Graficos Recharts */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  {/* Faturamento Semanal */}
                  <Card variant="glass" className="lg:col-span-8 p-6 flex flex-col gap-4">
                    <h3 className="font-serif text-lg font-bold text-theme-text">Ganhos Diários (R$)</h3>
                    <div className="w-full h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={billingData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#E0115F" stopOpacity={0.2} />
                              <stop offset="95%" stopColor="#E0115F" stopOpacity={0.0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E8D5D8" opacity={0.3} />
                          <XAxis dataKey="name" stroke="#4A373B" fontSize={11} tickLine={false} />
                          <YAxis stroke="#4A373B" fontSize={11} tickLine={false} />
                          <Tooltip
                            contentStyle={{
                              background: "rgba(255, 255, 255, 0.9)",
                              border: "1px solid #D4B2B8",
                              borderRadius: "12px",
                              fontSize: "11px",
                              fontFamily: "var(--font-sans)",
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="valor"
                            stroke="#E0115F"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorValue)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  {/* Ocupação por Profissional */}
                  <Card variant="glass" className="lg:col-span-4 p-6 flex flex-col gap-4">
                    <h3 className="font-serif text-lg font-bold text-theme-text">Visitas por Manicure</h3>
                    <div className="w-full h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={professionalPerformance} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E8D5D8" opacity={0.3} />
                          <XAxis dataKey="name" stroke="#4A373B" fontSize={11} tickLine={false} />
                          <YAxis stroke="#4A373B" fontSize={11} tickLine={false} />
                          <Tooltip
                            contentStyle={{
                              background: "rgba(255, 255, 255, 0.9)",
                              border: "1px solid #D4B2B8",
                              borderRadius: "12px",
                              fontSize: "11px",
                            }}
                          />
                          <Bar dataKey="atendimentos" radius={[8, 8, 0, 0]}>
                            {professionalPerformance.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.cor} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}

            {/* 2. ABA DO CALENDARIO MESTRE */}
            {activeTab === "calendar" && (
              <motion.div
                key="calendar"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-4"
              >
                <Card variant="glass" className="p-0 overflow-hidden">
                  <div className="grid grid-cols-4 border-b border-theme-border/20 bg-theme-bg-soft/40">
                    <div className="p-4 font-sans text-xs font-bold text-theme-text uppercase tracking-wider border-r border-theme-border/20">
                      Horário
                    </div>
                    {profissionais.map((prof) => (
                      <div
                        key={prof.id}
                        className="p-4 flex items-center justify-between border-r border-theme-border/20 last:border-0"
                      >
                        <span className="font-serif text-sm font-bold text-theme-text">{prof.nome}</span>
                        <span
                          className="w-3.5 h-3.5 rounded-full"
                          style={{ backgroundColor: prof.cor }}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Grid de horários e agendamentos */}
                  <div className="flex flex-col divide-y divide-theme-border/10">
                    {timeSlots.map((time) => (
                      <div key={time} className="grid grid-cols-4 min-h-[70px]">
                        {/* Horário da linha */}
                        <div className="p-4 font-sans text-xs font-bold text-theme-text/80 flex items-center border-r border-theme-border/20 bg-theme-bg-soft/10">
                          {time}
                        </div>

                        {/* Colunas dos profissionais */}
                        {profissionais.map((prof) => {
                          // Verificar se profissional tem almoço neste horário
                          const isAlmoco = time >= prof.almocoInicio && time < prof.almocoFim;
                          
                          // Procurar agendamento correspondente
                          const appt = mockAppointments.find(
                            (a) => a.proId === prof.id && a.time === time
                          );

                          return (
                            <div
                              key={prof.id}
                              className="p-2 border-r border-theme-border/10 last:border-0 flex items-stretch relative"
                            >
                              {isAlmoco ? (
                                <div className="w-full bg-theme-muted/10 border border-dashed border-theme-border/30 rounded-xl flex items-center justify-center font-sans text-[10px] text-theme-text/50 font-bold select-none">
                                  Almoço
                                </div>
                              ) : appt ? (
                                <div
                                  className="w-full p-2.5 rounded-xl border flex flex-col justify-center text-white"
                                  style={{
                                    backgroundColor: prof.cor,
                                    boxShadow: `0 4px 12px ${prof.cor}33`,
                                  }}
                                >
                                  <span className="font-sans text-xs font-bold truncate">
                                    {appt.cliente}
                                  </span>
                                  <span className="font-sans text-[9px] opacity-90 truncate">
                                    {appt.servico}
                                  </span>
                                </div>
                              ) : (
                                <button className="w-full rounded-xl bg-transparent border border-transparent hover:bg-theme-bg-soft/40 hover:border-theme-border/20 transition-all flex items-center justify-center font-sans text-[10px] text-theme-text/0 hover:text-theme-accent/50 font-bold cursor-pointer select-none">
                                  + Bloqueio / Reserva
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </Card>
              </motion.div>
            )}

            {/* 3. ABA DE ESCALA PROFISSIONAIS */}
            {activeTab === "staff" && (
              <motion.div
                key="staff"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-8"
              >
                {profissionais.map((prof) => (
                  <Card key={prof.id} variant="neumorphic" className="flex flex-col gap-6 p-6">
                    <div className="flex items-center gap-3 border-b border-theme-border/25 pb-4">
                      <div className="w-10 h-10 rounded-xl bg-theme-bg shadow-neumorphic-in flex items-center justify-center text-lg font-serif font-bold text-theme-text">
                        {prof.nome[0]}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-serif text-base font-bold text-theme-text">
                          {prof.nome}
                        </span>
                        <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-theme-text/60">
                          Manicure & Pedicure
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 font-sans text-xs text-theme-text">
                      {/* Entrada / Saída */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="font-semibold text-theme-text/60 uppercase tracking-wide text-[10px]">
                            Horário Entrada
                          </label>
                          <input
                            type="time"
                            value={prof.horaInicio}
                            onChange={(e) =>
                              handleUpdateProfessionalHours(prof.id, { horaInicio: e.target.value })
                            }
                            className="p-2.5 rounded-lg border border-theme-border/30 bg-[#FAFAFA]"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="font-semibold text-theme-text/60 uppercase tracking-wide text-[10px]">
                            Horário Saída
                          </label>
                          <input
                            type="time"
                            value={prof.horaFim}
                            onChange={(e) =>
                              handleUpdateProfessionalHours(prof.id, { horaFim: e.target.value })
                            }
                            className="p-2.5 rounded-lg border border-theme-border/30 bg-[#FAFAFA]"
                          />
                        </div>
                      </div>

                      {/* Almoço */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="font-semibold text-theme-text/60 uppercase tracking-wide text-[10px]">
                            Almoço Início
                          </label>
                          <input
                            type="time"
                            value={prof.almocoInicio}
                            onChange={(e) =>
                              handleUpdateProfessionalHours(prof.id, {
                                almocoInicio: e.target.value,
                              })
                            }
                            className="p-2.5 rounded-lg border border-theme-border/30 bg-[#FAFAFA]"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="font-semibold text-theme-text/60 uppercase tracking-wide text-[10px]">
                            Almoço Fim
                          </label>
                          <input
                            type="time"
                            value={prof.almocoFim}
                            onChange={(e) =>
                              handleUpdateProfessionalHours(prof.id, { almocoFim: e.target.value })
                            }
                            className="p-2.5 rounded-lg border border-theme-border/30 bg-[#FAFAFA]"
                          />
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="glass"
                      className="gap-2 mt-2"
                      onClick={() =>
                        handleUpdateProfessionalHours(prof.id, {
                          horaInicio: prof.horaInicio,
                          horaFim: prof.horaFim,
                        })
                      }
                    >
                      <Save className="w-4 h-4" />
                      Salvar Escala
                    </Button>
                  </Card>
                ))}
              </motion.div>
            )}

            {/* 4. ABA DE SERVICOS (CRUD) */}
            {activeTab === "services" && (
              <motion.div
                key="services"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-6"
              >
                <div className="flex justify-end">
                  <Button variant="accent" className="gap-2" onClick={openCreateService}>
                    <Plus className="w-4 h-4" />
                    Adicionar Serviço
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {servicos.map((serv) => (
                    <Card key={serv.id} variant="neumorphic" className="flex flex-col justify-between p-6">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-start justify-between">
                          <h3 className="font-serif text-lg font-bold text-theme-text">
                            {serv.nome}
                          </h3>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase border ${
                              serv.ativo
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                : "bg-zinc-50 border-zinc-200 text-zinc-600"
                            }`}
                          >
                            {serv.ativo ? "Ativo" : "Inativo"}
                          </span>
                        </div>
                        <p className="font-sans text-xs text-theme-text/85 leading-relaxed">
                          {serv.descricao}
                        </p>
                        <div className="flex items-center gap-4 text-xs font-semibold text-theme-text mt-2">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-theme-accent" />
                            {serv.duracao} min
                          </span>
                          <span className="text-theme-accent font-bold">
                            R$ {serv.preco.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-6 pt-4 border-t border-theme-border/10">
                        <button
                          onClick={() => openEditService(serv)}
                          className="py-2 rounded-xl bg-theme-bg shadow-neumorphic-out border border-[#FAFAFA] hover:shadow-neumorphic-in text-theme-text font-sans text-xs font-bold cursor-pointer select-none transition-all flex items-center justify-center gap-1.5"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteService(serv.id)}
                          className="py-2 rounded-xl bg-red-50/50 border border-transparent hover:bg-red-50 text-red-600 font-sans text-xs font-bold cursor-pointer select-none transition-all flex items-center justify-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Deletar
                        </button>
                      </div>
                    </Card>
                  ))}
                </div>
              </motion.div>
            )}

            {/* 5. ABA DE LOGS DO SISTEMA */}
            {activeTab === "logs" && (
              <motion.div
                key="logs"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex flex-col gap-4"
              >
                <Card variant="glass" className="p-0 overflow-hidden">
                  <div className="w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse font-sans text-xs sm:text-sm text-theme-text">
                      <thead>
                        <tr className="bg-theme-bg-soft/50 border-b border-theme-border/20">
                          <th className="p-4 font-bold text-theme-text/80">Data/Hora</th>
                          <th className="p-4 font-bold text-theme-text/80">Usuário</th>
                          <th className="p-4 font-bold text-theme-text/80">Ação</th>
                          <th className="p-4 font-bold text-theme-text/80">IP Address</th>
                          <th className="p-4 font-bold text-theme-text/80">Detalhes Payload</th>
                        </tr>
                      </thead>
                      <tbody>
                        {logs.map((log) => (
                          <tr
                            key={log.id}
                            className="border-b border-theme-border/10 last:border-0 hover:bg-[#FFF5F7]/30 transition-colors"
                          >
                            <td className="p-4 font-mono text-[10px] text-theme-text/70">{log.data}</td>
                            <td className="p-4 font-semibold">{log.usuario}</td>
                            <td className="p-4 text-theme-accent font-bold">{log.acao}</td>
                            <td className="p-4 text-theme-text/80 font-mono text-[10px]">{log.ip}</td>
                            <td className="p-4">
                              <code className="bg-white/80 border border-theme-border/20 px-2 py-1 rounded font-mono text-[10px] text-theme-text/90 block truncate max-w-xs">
                                {log.detalhes}
                              </code>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>

      {/* Modal Dialog de Cadastro/Edição de Serviço (CRUD) */}
      <AnimatePresence>
        {showServiceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              variants={overlayVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              onClick={() => setShowServiceModal(false)}
              className="absolute inset-0 bg-theme-text/25 backdrop-blur-sm"
            />

            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="relative w-full max-w-md p-8 rounded-[32px] bg-theme-bg border border-[#FAFAFA] shadow-2xl flex flex-col gap-6 z-10"
            >
              <button
                onClick={() => setShowServiceModal(false)}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-theme-bg shadow-neumorphic-out border border-[#FAFAFA] hover:shadow-neumorphic-in flex items-center justify-center text-theme-text/60 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex flex-col gap-1.5">
                <h4 className="font-serif text-2xl font-bold text-theme-text">
                  {selectedService ? "Editar Serviço" : "Novo Serviço"}
                </h4>
                <p className="font-sans text-xs text-theme-text/75">
                  Atualize o catálogo de manicure, pedicure e procedimentos artísticos.
                </p>
              </div>

              <hr className="border-theme-border/20" />

              <div className="flex flex-col gap-4 font-sans text-xs text-theme-text">
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-theme-text/80 uppercase tracking-wider text-[10px]">
                    Nome do Serviço
                  </label>
                  <input
                    type="text"
                    value={serviceForm.nome}
                    onChange={(e) => setServiceForm({ ...serviceForm, nome: e.target.value })}
                    placeholder="Ex: Manicure Spa Diamond"
                    className="p-3 rounded-xl border border-theme-border/30 focus:outline-none focus:ring-2 focus:ring-theme-accent bg-[#FAFAFA]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-theme-text/80 uppercase tracking-wider text-[10px]">
                      Preço (R$)
                    </label>
                    <input
                      type="number"
                      value={serviceForm.preco}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, preco: Number(e.target.value) })
                      }
                      className="p-3 rounded-xl border border-theme-border/30 focus:outline-none focus:ring-2 focus:ring-theme-accent bg-[#FAFAFA]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-theme-text/80 uppercase tracking-wider text-[10px]">
                      Duração (Minutos)
                    </label>
                    <input
                      type="number"
                      value={serviceForm.duracao}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, duracao: Number(e.target.value) })
                      }
                      className="p-3 rounded-xl border border-theme-border/30 focus:outline-none focus:ring-2 focus:ring-theme-accent bg-[#FAFAFA]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-theme-text/80 uppercase tracking-wider text-[10px]">
                    Descrição Curta
                  </label>
                  <textarea
                    rows={2}
                    value={serviceForm.descricao}
                    onChange={(e) => setServiceForm({ ...serviceForm, descricao: e.target.value })}
                    placeholder="Descrição para a cliente ler no agendamento..."
                    className="p-3 rounded-xl border border-theme-border/30 focus:outline-none focus:ring-2 focus:ring-theme-accent bg-[#FAFAFA]"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-theme-border/10 pt-4 mt-2">
                  <span className="font-semibold text-theme-text/80 uppercase tracking-wider text-[10px]">
                    Serviço Habilitado para Agendamentos
                  </span>
                  <input
                    type="checkbox"
                    checked={serviceForm.ativo}
                    onChange={(e) => setServiceForm({ ...serviceForm, ativo: e.target.checked })}
                    className="w-5 h-5 accent-theme-accent cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button variant="glass" onClick={() => setShowServiceModal(false)}>
                  Cancelar
                </Button>
                <Button variant="accent" onClick={handleSaveService}>
                  Salvar
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
