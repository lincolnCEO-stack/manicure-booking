import { describe, it, expect, vi, beforeEach } from "vitest";
import { createBookingAction } from "./booking";

// Mock do módulo de servidor do Supabase
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(() => Promise.resolve({
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-123" } } }),
    },
    rpc: vi.fn().mockResolvedValue({ data: "booking-12345", error: null }),
  })),
}));

describe("createBookingAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve criar um agendamento com sucesso em modo simulado (caso chaves não configuradas)", async () => {
    // Definimos variáveis de ambiente vazias para forçar o fallback simulado
    const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "";

    const result = await createBookingAction({
      clienteId: "user-123",
      profissionalId: "p1",
      servicoId: "s1",
      data: "2026-07-01",
      horaInicio: "14:00",
      observacoes: "Sem observações",
    });

    expect(result.success).toBe(true);
    expect(result.bookingId).toContain("mock-booking-uuid-");

    // Restaura a variável
    process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
  });

  it("deve falhar de forma simulada no horário bloqueado das 10:00", async () => {
    const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "";

    const result = await createBookingAction({
      clienteId: "user-123",
      profissionalId: "p1",
      servicoId: "s1",
      data: "2026-07-01",
      horaInicio: "10:00", // Horário simulado de conflito de agenda
    });

    expect(result.success).toBe(false);
    expect(result.error).toBe("O profissional selecionado já possui um agendamento ou bloqueio concorrente neste período.");

    process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
  });
});
