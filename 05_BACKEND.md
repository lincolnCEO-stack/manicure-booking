# 05_BACKEND - LÓGICA DE NEGÓCIO, SERVER ACTIONS E EDGE FUNCTIONS

## 1. Prevenção de Conflitos e Overbooking (Transações Atômicas)
Para garantir que dois clientes não consigam agendar exatamente o mesmo profissional no mesmo dia e horário simultaneamente, a lógica de validação deve ser realizada no nível de banco de dados por meio de transações isoladas e restrições.

### Função PostgreSQL de Agendamento Atômico
Uma função PostgreSQL PL/pgSQL executada no banco de dados lida com a inserção sob isolamento estrito:

```sql
CREATE OR REPLACE FUNCTION realizar_agendamento(
    p_cliente_id UUID,
    p_profissional_id UUID,
    p_servico_id UUID,
    p_data DATE,
    p_hora_inicio TIME,
    p_observacoes TEXT
) RETURNS UUID AS $$
DECLARE
    v_duracao INTEGER;
    v_hora_fim TIME;
    v_conflito INTEGER;
    v_agendamento_id UUID;
BEGIN
    -- 1. Obter a duração do serviço escolhido
    SELECT duracao_minutos INTO v_duracao FROM servicos WHERE id = p_servico_id AND ativo = true;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Serviço inválido ou inativo.';
    END IF;

    -- 2. Calcular o horário de término previsto
    v_hora_fim := (p_hora_inicio + (v_duracao || ' minutes')::INTERVAL)::TIME;

    -- 3. Iniciar verificação de conflitos sob bloqueio de escrita (FOR UPDATE)
    -- Isso garante que transações concorrentes aguardem a resolução desta query.
    SELECT COUNT(*) INTO v_conflito 
    FROM agendamentos 
    WHERE profissional_id = p_profissional_id
      AND data = p_data
      AND status IN ('confirmado', 'pendente')
      AND (
         (hora_inicio, hora_fim) OVERLAPS (p_hora_inicio, v_hora_fim)
      )
    FOR UPDATE;

    IF v_conflito > 0 THEN
        RAISE EXCEPTION 'O profissional selecionado já possui um agendamento ou bloqueio neste período.';
    END IF;

    -- 4. Verificar se o horário está dentro da jornada de trabalho do profissional
    -- E garantir que não choca com o horário de almoço
    IF NOT EXISTS (
        SELECT 1 FROM horarios_trabalho
        WHERE profissional_id = p_profissional_id
          AND dia_semana = EXTRACT(DOW FROM p_data)::INTEGER
          AND p_hora_inicio >= hora_inicio
          AND v_hora_fim <= hora_fim
          AND (
              hora_almoco_inicio IS NULL OR 
              NOT (
                  (p_hora_inicio, v_hora_fim) OVERLAPS (hora_almoco_inicio, hora_almoco_fim)
              )
          )
    ) THEN
        RAISE EXCEPTION 'O horário selecionado está fora da jornada de trabalho ou coincide com o intervalo do profissional.';
    END IF;

    -- 5. Inserir o agendamento
    INSERT INTO agendamentos (cliente_id, profissional_id, servico_id, data, hora_inicio, hora_fim, status, observacoes)
    VALUES (p_cliente_id, p_profissional_id, p_servico_id, p_data, p_hora_inicio, v_hora_fim, 'confirmado', p_observacoes)
    RETURNING id INTO v_agendamento_id;

    RETURN v_agendamento_id;
END;
$$ LANGUAGE plpgsql;
```

---

## 2. Server Actions de Chamada Direta (Next.js)
No lado do Next.js, as mutações chamam a função SQL de forma limpa, tratando erros de concorrência de forma elegante:

```typescript
// src/actions/booking.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

interface BookingParams {
  clienteId: string;
  profissionalId: string;
  servicoId: string;
  data: string; // YYYY-MM-DD
  horaInicio: string; // HH:MM:SS
  observacoes?: string;
}

export async function createBookingAction(params: BookingParams) {
  const supabase = createClient();
  
  // Validar se o usuário que chama é de fato o cliente_id (proteção IDOR)
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || user.id !== params.clienteId) {
    return { success: false, error: "Acesso não autorizado." };
  }

  // Executar a RPC atômica criada no Postgres
  const { data, error } = await supabase.rpc("realizar_agendamento", {
    p_cliente_id: params.clienteId,
    p_profissional_id: params.profissionalId,
    p_servico_id: params.servicoId,
    p_data: params.data,
    p_hora_inicio: params.horaInicio,
    p_observacoes: params.observacoes || ""
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/dashboard/cliente");
  revalidatePath("/admin/agenda");

  return { success: true, bookingId: data };
}
```

---

## 3. Webhooks e Supabase Listeners (Notificações Realtime)
- **Supabase Database Triggers & Webhooks:** Sempre que um agendamento for criado ou atualizado (`INSERT` ou `UPDATE` na tabela `agendamentos`), uma trigger invoca uma função de notificação automática.
- **Canal de Realtime (Supabase Broadcast):** Os clientes em tempo real escutam as atualizações na tabela de agendamentos para o dia visualizado. Se um novo registro de status `confirmado` for inserido, o horário correspondente no grid de agendamento de outros usuários é desabilitado imediatamente sem necessidade de recarregar a página.

---

## 4. Integração de Mensageria e Lembretes
- **Lembretes Automáticos:** Integração via Supabase Edge Functions agendada via **pg_cron** rodando diariamente a cada hora.
- **Funcionamento:** O script verifica agendamentos confirmados marcados para as próximas 24 horas e dispara chamadas de API para um gateway parceiro de envio de mensagens (ex: Twilio / WhatsApp API) e emails transacionais (ex: Resend) contendo o link de confirmação direta e a política de cancelamento de 24h.
