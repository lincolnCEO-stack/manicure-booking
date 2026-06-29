# 08_TESTES - ESTRATÉGIA DE GARANTIA DE QUALIDADE (QA) E TESTES

## 1. Visão Geral da Estratégia de Testes
Para garantir que o SaaS Premium funcione sem falhas nos fluxos mais críticos, adotamos uma estratégia híbrida focada em testes automatizados de unidade, integração e ponta a ponta (E2E).

```mermaid
graph TD
    A[Fluxo de QA] --> B[Testes Unitários & Integração - Vitest]
    A --> C[Testes End-to-End - Playwright]
    B --> B1[Validação de Regras de Negócio nas Server Actions]
    B --> B2[Cálculo de Término de Horários]
    C --> C1[Fluxo Completo de Agendamento em 3 Etapas]
    C --> C2[Barreira de Bloqueio de 24h para Cancelamento]
```

---

## 2. Testes de Unidade e Integração (Vitest)
Os testes unitários e de integração validam as regras de negócio das Server Actions, garantindo que o banco de dados e as validações de horário funcionem corretamente de forma isolada.

### Exemplo de Teste de Integração de Server Action (`actions/booking.test.ts`)
```typescript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createBookingAction } from "./booking";
import { createClient } from "@/lib/supabase/server";

// Mock do cliente Supabase
vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn()
}));

describe("createBookingAction", () => {
  const mockSupabase: any = {
    auth: {
      getUser: vi.fn()
    },
    rpc: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (createClient as any).mockReturnValue(mockSupabase);
  });

  it("deve rejeitar agendamentos se o usuário não estiver autenticado", async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null } });

    const result = await createBookingAction({
      clienteId: "user-123",
      profissionalId: "pro-999",
      servicoId: "service-000",
      data: "2026-07-01",
      horaInicio: "14:00:00"
    });

    expect(result.success).toBe(false);
    expect(result.error).toBe("Acesso não autorizado.");
  });

  it("deve chamar a RPC realizar_agendamento com sucesso no banco de dados", async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ 
      data: { user: { id: "user-123" } } 
    });
    mockSupabase.rpc.mockResolvedValue({ data: "booking-uuid-777", error: null });

    const result = await createBookingAction({
      clienteId: "user-123",
      profissionalId: "pro-999",
      servicoId: "service-000",
      data: "2026-07-01",
      horaInicio: "14:00:00"
    });

    expect(result.success).toBe(true);
    expect(result.bookingId).toBe("booking-uuid-777");
    expect(mockSupabase.rpc).toHaveBeenCalledWith("realizar_agendamento", {
      p_cliente_id: "user-123",
      p_profissional_id: "pro-999",
      p_servico_id: "service-000",
      p_data: "2026-07-01",
      p_hora_inicio: "14:00:00",
      p_observacoes: ""
    });
  });
});
```

---

## 3. Testes End-to-End (E2E) com Playwright
Os testes E2E executam simulações reais de navegação em um navegador headless, testando a integração completa da interface com o Supabase e as animações do fluxo.

### Exemplo de Teste E2E do Fluxo Crítico de Agendamento (`tests/booking-flow.spec.ts`)
```typescript
import { test, expect } from "@playwright/test";

test.describe("Fluxo de Agendamento em 3 Etapas", () => {
  test.beforeEach(async ({ page }) => {
    // 1. Simular autenticação ou ir direto para a Landing Page
    await page.goto("/");
  });

  test("deve concluir o fluxo de agendamento com sucesso", async ({ page }) => {
    // Clicar no botão para iniciar agendamento
    await page.click('text="Reservar Experiência"');
    await expect(page).toHaveURL(/\/agendamento/);

    // ETAPA 1: Selecionar Categoria e Serviço
    await page.click('text="Manicure Premium"');
    await page.click('button[aria-label="Selecionar serviço Manicure Clássica"]');
    await page.click('button:has-text("Próximo")');

    // ETAPA 2: Escolher o Profissional
    // Validar se o card do profissional inclina levemente (animação de hover)
    const cardProfissional = page.locator('text="Mariana Silva"');
    await cardProfissional.hover();
    await cardProfissional.click();
    await page.click('button:has-text("Próximo")');

    // ETAPA 3: Escolher Data e Horário
    // Clicar no próximo dia disponível no calendário
    await page.click('button[aria-label*="Dia disponível"]');
    // Selecionar um horário ativo neumórfico vítreo
    await page.click('button[aria-label="Selecionar horário 14:00"]');
    
    // Finalizar Reserva
    await page.click('button:has-text("Confirmar Agendamento")');

    // Sucesso
    await expect(page.locator('text="Agendamento Confirmado!"')).toBeVisible();
    await expect(page.locator('text="Seu horário com Mariana Silva está reservado"')).toBeVisible();
  });

  test("deve bloquear cancelamento se faltar menos de 24h para o serviço", async ({ page }) => {
    // 1. Navegar para o dashboard do cliente
    await page.goto("/dashboard/cliente");
    
    // Encontrar um agendamento agendado para hoje (menos de 24h)
    const cardAgendamentoProximo = page.locator('.booking-card:has-text("Hoje")');
    const botaoCancelar = cardAgendamentoProximo.locator('button:has-text("Cancelar")');
    
    // Tentar clicar no botão de cancelar
    await botaoCancelar.click();
    
    // Deve exibir toast/alerta informando da impossibilidade de cancelamento
    await expect(page.locator('text="Não é possível realizar cancelamentos com menos de 24h de antecedência."')).toBeVisible();
  });
});
```
