# 06_ADMIN - PAINEL ADMINISTRATIVO E GESTÃO ERP DO SALÃO

## 1. Visão Geral do Painel ERP
O **Dashboard Admin** funciona como o centro de operações do salão de beleza premium. Ele consolida os dados de faturamento, controle de equipe de manicures/pedicures, parametrização de catálogo e gerenciamento de reservas em uma única interface responsiva e protegida.

---

## 2. Dashboard de Faturamento e Métricas (KPIs)
A tela principal do Admin apresenta cartões de desempenho com suporte a filtros de período (Hoje, Últimos 7 dias, Mês Atual, Personalizado):
- **Faturamento Total:** Soma de todos os pagamentos com status `pago`.
- **Taxa de Ocupação:** Percentual de horários agendados em relação à capacidade máxima de atendimento de toda a equipe cadastrada.
- **Ticket Médio:** Valor médio gasto por cliente por atendimento.
- **Novos Clientes Cadastrados:** Quantidade de perfis de clientes criados no período.
*Gráficos de linha e área (gerados com Recharts/Shadcn) demonstram a evolução do faturamento comparado ao mês anterior.*

---

## 3. Calendário Unificado com Suporte a Drag-and-Drop
O coração operacional do administrador é a tela da Agenda Geral:
- **Visualização Semanal/Mensal:** Exibe colunas lado a lado para cada profissional ativo no dia selecionado, com blocos coloridos representando seus agendamentos de acordo com a cor do profissional (`cor_identificacao`).
- **Drag-and-Drop (Arrastar e Soltar):** Construído com `@hello-pangea/dnd` ou `react-dnd` integrado ao FullCalendar. Permite ao administrador clicar em um agendamento e arrastá-lo para mudar o profissional ou alterar o horário de início de forma ágil.
- **Persistência Imediata:** Ao soltar o agendamento no novo horário, uma Server Action de atualização é chamada. Se houver sobreposição (overbooking), a transação do banco rejeita e o bloco retorna visualmente ao local original com um aviso Toast de erro descritivo.

---

## 4. Gestão de Catálogo (Serviços e Categorias)
- **Interface CRUD:** Telas completas para criar, visualizar, editar e desativar serviços e categorias.
- **Upload de Imagens:** Upload direto via drag-and-drop de fotos de exemplo dos serviços para o **Supabase Storage** (Bucket `servicos`), gerando URLs públicas salvas no banco.
- **Ordenação:** Possibilidade de reordenar categorias de serviços para definir qual aparece primeiro no fluxo do cliente final.

---

## 5. Controle de Acesso Baseado em Perfis (RBAC)
As rotas sob `/admin` e as tabelas críticas possuem validação explícita de cargo administrativo:
- **Tabela `admins`:** Apenas UUIDs registrados nessa tabela podem passar pelo middleware de segurança do Next.js.
- **Middleware de Proteção:**
  ```typescript
  // src/middleware.ts
  import { createServerClient } from "@supabase/ssr";
  import { NextResponse, type NextRequest } from "next/server";

  export async function middleware(request: NextRequest) {
    let response = NextResponse.next({ request });
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll() { return request.cookies.getAll(); }, setAll(cookiesToSet) { cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value)); } } }
    );

    const { data: { user } } = await supabase.auth.getUser();

    // Proteger rotas /admin
    if (request.nextUrl.pathname.startsWith("/admin")) {
      if (!user) {
        return NextResponse.redirect(new URL("/login", request.url));
      }
      
      // Consultar tabela de admins no Supabase
      const { data: admin } = await supabase
        .from("admins")
        .select("id")
        .eq("id", user.id)
        .single();

      if (!admin) {
        return NextResponse.redirect(new URL("/", request.url)); // Redireciona não-admins
      }
    }

    return response;
  }
  ```

---

## 6. Logs de Auditoria do Sistema
Para rastreamento de ações críticas dentro do ERP, todas as alterações em serviços, cancelamentos feitos fora do prazo, alterações manuais de reservas no calendário unificado e alterações de permissões disparam inserts automáticos na tabela `logs`, identificando o usuário executor, a ação executada, o payload JSON antigo/novo e o endereço IP da requisição.

---

## 7. Exportação de Relatórios
- **Exportação de Faturamento e Agendamentos:** Botões na tela de finanças que filtram dados do banco e geram dinamicamente arquivos no formato:
  - **CSV:** Formato tabulado simples para importação direta no Excel/Sheets.
  - **PDF:** Layout de relatório elegante com o logotipo "Eagle" no cabeçalho, tabelas de ganhos por profissional e resumo tributário/faturamento, gerado usando `@react-pdf/renderer` do lado do servidor.
