# 00_PRD_MASTER - DOCUMENTO DE REQUISITOS DO PRODUTO (PRD)

## 1. Visão Geral do Produto
O **SaaS Premium de Agendamento (Manicure & Pedicure)** é uma plataforma voltada para salões e profissionais independentes de estética de alto padrão que necessitam de um sistema de reserva e gerenciamento de agenda ultra-fluido, visualmente impressionante e altamente interativo. O principal foco do produto é oferecer uma experiência de usuário (UX) excepcional para os clientes finais, reduzindo a fricção no momento do agendamento, ao mesmo tempo que disponibiliza ferramentas robustas de ERP e gestão financeira para profissionais e administradores.

---

## 2. Público-Alvo
- **Clientes de Alto Padrão:** Pessoas que buscam facilidade, agilidade e uma experiência visual premium ao agendar seus serviços de manicure e pedicure, valorizando design sofisticado, clareza visual e interatividade fluida.
- **Profissionais de Estética (Manicures/Pedicures):** Prestadores de serviço que necessitam visualizar e gerenciar suas próprias agendas diárias, horários de trabalho e relatórios de desempenho de forma simplificada e em tempo real.
- **Administradores do Salão:** Proprietários e gestores que monitoram o faturamento global, gerenciam a equipe de profissionais, controlam o cadastro de serviços e categorias, analisam relatórios e lidam com a parametrização geral do negócio.

---

## 3. Objetivos do Negócio e do Produto
- **Eficiência de Conversão:** Reduzir o tempo médio para conclusão de um agendamento para **menos de 45 segundos** (processo em 3 etapas fluídas).
- **Retenção de Usuários:** Manter o engajamento através de uma interface interativa (Espaço 3D para escolha de formatos/estilos de unha, animações fluidas de carregamento e confirmações).
- **Otimização de Agenda:** Minimizar o tempo ocioso dos profissionais e evitar conflitos de horários (overbooking) de forma 100% automatizada.
- **Redução de No-Shows:** Automatizar o envio de lembretes e alertas para os clientes em tempo real, diminuindo ausências não planejadas.

---

## 4. Stack Tecnológica
- **Framework Principal:** Next.js 14+ (App Router) com TypeScript estruturado.
- **Estilização e Layout:** Tailwind CSS para flexibilidade estilística e Shadcn/ui para componentes base.
- **Animações e Interatividade:** Framer Motion e GSAP para microinterações e transições fluidas; Three.js/React Three Fiber para renderização 3D de modelos de unha.
- **Backend / BaaS:** Supabase.
  - **Autenticação:** Supabase Auth (Magic Link, E-mail/Senha e OAuth social).
  - **Banco de Dados:** PostgreSQL (Supabase Database).
  - **Realtime:** Supabase Realtime para sincronização de agendas e visualização de horários ocupados.
  - **Storage:** Supabase Storage para armazenamento de fotos dos profissionais, serviços e galeria de unhas.
- **Infraestrutura:** GitHub para versionamento e Vercel para deploy automático e cache ISR/SSR.

---

## 5. Funcionalidades Core (Principais)
1. **Landing Page Premium & Interativa:**
   - Seção Hero de alto impacto visual com logotipo animado "Eagle" (vetor SVG com autoescrita).
   - Scroll linear suave e gradientes fluidos ao fundo.
   - Chamada direta para ação (CTA) para iniciar o fluxo de agendamento.
2. **Fluxo de Agendamento em 3 Etapas:**
   - **Etapa 1: Seleção de Serviço e Categoria** (com exibição do Espaço 3D interativo para visualização e customização de estilos e formatos de unha).
   - **Etapa 2: Escolha do Profissional** (com cards interativos e rotação isométrica 3D no hover).
   - **Etapa 3: Seleção de Data/Horário e Confirmação** (com visualização de horários em tempo real e sinalizador de concorrência ativa).
3. **Painel do Profissional (Agenda & Horários):**
   - Agenda diária e semanal pessoal, com atualização em tempo real sobre novos agendamentos e cancelamentos.
   - Controle de horários de trabalho, pausas e bloqueio de ausências.
4. **Dashboard Administrativo / ERP (Visão Global):**
   - Visão consolidada de faturamento diário, semanal e mensal.
   - Calendário mestre com visualização semanal/mensal de todos os profissionais e suporte a drag-and-drop para remarcação.
   - Cadastro e gestão de serviços, categorias e profissionais.
   - Relatórios financeiros detalhados exportáveis para PDF/CSV.
5. **Notificações em Tempo Real:**
   - Atualizações instantâneas na interface para outros clientes se um horário foi ocupado.
   - Lembretes automáticos e notificações internas para o cliente e profissional no momento do agendamento, alteração ou cancelamento.

---

## 6. Regras de Negócio Estritas
- **Bloqueio de Horários (Anti-Overbooking):** O sistema deve processar o agendamento de forma atômica no banco de dados. Duas tentativas simultâneas para o mesmo profissional e horário devem resultar no sucesso de uma e rejeição amigável imediata da outra.
- **Política de Cancelamento:** O cancelamento de agendamentos por parte do cliente é permitido apenas até **24 horas antes** do horário reservado. Após esse período, o cancelamento é bloqueado no painel do cliente, devendo este entrar em contato direto com a administração.
- **Isolamento de Dados (Permissões baseadas em RBAC):**
  - **Profissionais** só conseguem ler e gerenciar seus próprios horários e agenda de atendimento.
  - **Clientes** só acessam seus próprios perfis, histórico e reservas futuras.
  - **Administradores (Admins)** possuem acesso irrestrito a todas as tabelas, faturamento geral, logs do sistema e configurações globais.

---

## 7. Critérios de Qualidade e Desempenho
- **Core Web Vitals:** 
  - *Largest Contentful Paint (LCP):* < 2.0s.
  - *First Input Delay (FID):* < 100ms.
  - *Cumulative Layout Shift (CLS):* < 0.1.
- **Acessibilidade:** Conformidade com o padrão WCAG AA, com contraste de cor apropriado, uso correto de tags semânticas, navegação por teclado e atributos `aria-label` para todos os elementos interativos.
- **Design Responsivo:** Foco estrito em *Mobile-First*, garantindo que o fluxo de agendamento seja extremamente confortável e rápido em smartphones de qualquer resolução de tela, sem perder a elegância da versão Desktop.
