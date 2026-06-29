"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

interface BookingParams {
  clienteId: string;
  profissionalId: string;
  servicoId: string;
  data: string; // YYYY-MM-DD
  horaInicio: string; // HH:MM
  observacoes?: string;
}

export async function createBookingAction(params: BookingParams) {
  const isConfigured =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://placeholder-url.supabase.co";

  // Simulação Local de Concorrência e Criação se o Supabase não estiver ativado
  if (!isConfigured) {
    // Atraso de rede artificial para loading state na UI
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Regra Simulada de Concorrência (simular overbooking para propósitos de teste):
    // Bloquear de forma determinística agendamentos às 10:00 ou 16:00
    if (params.horaInicio === "10:00" || params.horaInicio === "16:00") {
      return {
        success: false,
        error: "O profissional selecionado já possui um agendamento ou bloqueio concorrente neste período.",
      };
    }

    return {
      success: true,
      bookingId: `mock-booking-uuid-${Math.random().toString(36).substr(2, 9)}`,
    };
  }

  try {
    const supabase = await createClient();

    // 1. Obter usuário logado para garantir autoria (proteção RLS/IDOR)
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { success: false, error: "Você precisa estar autenticado para realizar reservas." };
    }

    // 2. Chamar a RPC atômica criada no Postgres (realizar_agendamento)
    // Isso garante isolamento estrito contra overbooking por bloqueio FOR UPDATE
    const { data, error } = await supabase.rpc("realizar_agendamento", {
      p_cliente_id: user.id,
      p_profissional_id: params.profissionalId,
      p_servico_id: params.servicoId,
      p_data: params.data,
      p_hora_inicio: `${params.horaInicio}:00`, // Formatar HH:MM:SS para TIME
      p_observacoes: params.observacoes || "",
    });

    if (error) {
      throw error;
    }

    // Revalidar caminhos de rotas afetados
    revalidatePath("/dashboard/cliente");
    revalidatePath("/admin/agenda");

    return { success: true, bookingId: data };
  } catch (err) {
    const error = err as Error;
    return {
      success: false,
      error: error.message || "Ocorreu um erro ao tentar processar o agendamento.",
    };
  }
}
