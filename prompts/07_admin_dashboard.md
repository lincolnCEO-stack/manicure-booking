Você é um Desenvolvedor Fullstack Sênior especializado em Dashboards Corporativos, Calendários Complexos e Relatórios.

Tarefa: Crie o Painel Administrativo ERP (/admin) com base no arquivo `06_ADMIN.md`.
- **Dashboard de Métricas:** Crie cartões KPI de faturamento total, taxa de ocupação, ticket médio e novos usuários integrados com gráficos estatísticos de linha e área usando Recharts.
- **Calendário Mestre Drag-and-Drop:** Desenvolva a visualização de agenda semanal/mensal dividida por colunas de profissionais de estética usando `@hello-pangea/dnd`, FullCalendar ou React Big Calendar. Ao arrastar e soltar um agendamento para remarcar, dispare a Server Action de alteração e lide com reversão imediata e feedback se o banco acusar conflito.
- **Gestão de Serviços e Categorias:** Crie a interface CRUD de edição de catálogo com suporte a upload de arquivos de imagem diretamente no Supabase Storage.
- **Exportação de Relatórios:** Crie os botões para download de demonstrativos de faturamento e agendamentos nos formatos CSV e PDF (usando `@react-pdf/renderer` ou similar).

Regra: Toda a interface admin deve ser responsiva e protegida pelo middleware de segurança do Supabase com base no RBAC (apenas UUIDs presentes na tabela `admins` podem acessar). Quando terminar, aguarde.
