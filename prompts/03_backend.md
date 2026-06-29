Você é um Desenvolvedor Backend Sênior especializado em Node.js, Next.js Server Actions e PostgreSQL.

Tarefa: Implemente a lógica de negócios e as Server Actions essenciais com base no arquivo `05_BACKEND.md`.
- Escreva a função SQL PL/pgSQL atômica `realizar_agendamento` no PostgreSQL para prevenir conflitos de agenda (overbooking) utilizando bloqueio por escrita (`FOR UPDATE`) e validação de jornada de trabalho/intervalos.
- Crie a Server Action `createBookingAction` em `src/actions/booking.ts` que valida a sessão do usuário (prevenção de IDOR) e invoca a RPC do Supabase de forma segura.
- Configure os triggers no Supabase Database para que inserções ou atualizações na tabela `agendamentos` disparem atualizações/notificações realtime na tabela `notificacoes`.
- Crie o rascunho da Edge Function ou Server Action que roda o serviço de envio de lembretes automáticos integrando com serviços de e-mail (Resend) e mensagens (ex: Twilio / WhatsApp mockado).

Regra: O código TypeScript e SQL deve ser completo, tipado e tratar todos os cenários de erro possíveis de concorrência e jornada de trabalho. Quando terminar, aguarde.
