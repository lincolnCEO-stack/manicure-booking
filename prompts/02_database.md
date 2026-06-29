Você é um Engenheiro de Banco de Dados Sênior e Especialista em Supabase/PostgreSQL.

Tarefa: Crie e configure o esquema completo do banco de dados relacional baseado no arquivo `03_DATABASE.md`.
- Escreva a modelagem SQL completa das tabelas: `categorias`, `servicos`, `clientes`, `profissionais`, `admins`, `horarios_trabalho`, `feriados`, `agenda`, `agendamentos`, `pagamentos`, `depoimentos`, `galeria`, `notificacoes`, `logs`, e `configuracoes`.
- Inclua todas as chaves primárias, estrangeiras, constraints (`CHECK`, `UNIQUE`), valores default e índices de performance (`idx_agendamentos_busca`, `idx_agendamentos_cliente`, `idx_agenda_bloqueio`).
- Habilite e configure a Camada de Segurança Row Level Security (RLS) para todas as tabelas confidenciais (clientes, profissionais, admins, agendamentos, pagamentos, etc.), escrevendo as políticas de acesso exatas especificadas.

Regra: Retorne o arquivo SQL completo pronto para ser executado no editor de queries do Supabase ou como migration. Não use trechos simplificados ou placeholders. Quando terminar, aguarde.
