# 07_DEPLOY - CI/CD, INFRAESTRUTURA E ESTRATÉGIA DE CACHE

## 1. Pipeline de CI/CD (GitHub Actions para Vercel)
O ciclo de publicação do software é totalmente automatizado através de workflows do GitHub Actions que validam o código antes de acionar o deploy contínuo na Vercel.

### Configuração do Workflow (.github/workflows/deploy.yml)
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Run Linter
        run: npm run lint

      - name: Run Tests (Vitest)
        run: npm run test:run

      - name: Build Application (Dry Run)
        run: npm run build
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
          SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}

  deploy:
    needs: validate
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Deploy to Vercel (Production)
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 2. Variáveis de Ambiente Necessárias
As seguintes chaves devem ser configuradas nas configurações de ambiente da Vercel (Production/Preview) e nos segredos do GitHub Actions:

| Nome da Variável | Escopo | Descrição |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | URL pública de acesso ao projeto do Supabase. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Server | Chave pública anônima do Supabase para acesso RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server Only | Chave de serviço secreta (ignora políticas RLS) para triggers administrativas. |
| `DATABASE_URL` | Server Only | String de conexão direta com o Postgres do Supabase (útil se for rodar migrações/Prisma). |
| `NEXT_PUBLIC_SITE_URL` | Client & Server | URL de produção da aplicação (usada nos retornos de Auth e SEO). |

---

## 3. Estratégias de Cache e Renderização (Next.js)

### A. Incremental Static Regeneration (ISR)
- **Onde é aplicado:** Catálogo público de serviços e categorias (`/servicos`, `/`) e portfólio de fotos da galeria.
- **Funcionamento:** Estas páginas contêm pouca variação diária. Elas são renderizadas de forma estática no build para carregamento instantâneo.
- **Configuração de Revalidação:**
  ```typescript
  // Exemplo no Server Component do Catálogo de Serviços
  export const revalidate = 3600; // Revalida o cache a cada 1 hora (em segundos)
  ```
- **Revalidação On-Demand (Sob Demanda):** Sempre que o administrador criar, editar ou apagar um serviço através do painel ERP, a Server Action chama a limpeza do cache de forma forçada usando:
  ```typescript
  revalidatePath("/");
  ```

### B. Server-Side Rendering (SSR) e Dynamic Rendering
- **Onde é aplicado:** Fluxo de Agendamento (Etapa de escolha de horários), Dashboard do Cliente, Dashboard do Profissional e Admin ERP.
- **Funcionamento:** Estes caminhos de rota lidam com dados altamente dinâmicos e personalizados por usuário.
- **Configuração:**
  ```typescript
  // Forçar renderização dinâmica para evitar o cache de dados obsoletos de agenda
  export const dynamic = "force-dynamic";
  ```
- **Sessões e Cookies:** Como o Supabase Auth armazena tokens em cookies, o Next.js automaticamente desativa o cache estático para essas rotas protegidas, garantindo a integridade dos dados expostos.
