# 01_ARQUITETURA - ESTRUTURA E PADRÕES DE PROJETO

## 1. Estrutura de Pastas (Exact Pattern)
O projeto deve seguir rigorosamente a seguinte estrutura de diretórios para garantir separação de responsabilidades e escalabilidade:

```text
manicure-booking/
├── public/                 # Assets estáticos (imagens, ícones, modelos 3D)
├── src/
│   ├── app/                # Next.js App Router (Roteamento e Layouts)
│   │   ├── (auth)/         # Rota agrupada de Autenticação (Login, Cadastro)
│   │   ├── (booking)/      # Rota agrupada do Fluxo de Agendamento
│   │   ├── (dashboard)/    # Rota agrupada dos Painéis (Cliente, Profissional)
│   │   ├── admin/          # Rota do Painel do Administrador (ERP)
│   │   ├── api/            # API Routes e Webhooks
│   │   ├── layout.tsx      # Layout Root da aplicação
│   │   └── page.tsx        # Landing Page Principal
│   ├── components/         # Componentes compartilhados globais (UI, Form, Common)
│   │   ├── ui/             # Componentes Shadcn/ui primitivos
│   │   └── feedback/       # Skeletons, Spinners, Modais de Alerta
│   ├── features/           # Funcionalidades modulares com isolamento de contexto (Feature-First)
│   │   ├── booking/        # Componentes, hooks e lógica específicos do agendamento
│   │   ├── admin/          # Componentes e tabelas de gestão do ERP
│   │   ├── auth/           # Formulários e estados de autenticação
│   │   └── notifications/  # Lógica de realtime e centrais de notificação
│   ├── hooks/              # Hooks React globais e reutilizáveis
│   ├── lib/                # Configurações de bibliotecas (supabase/client, supabase/server, utils)
│   ├── services/           # Chamadas a APIs externas e SDKs (ex: Gateway de Pagamentos, SMS)
│   ├── actions/            # Next.js Server Actions para mutação de dados
│   ├── schemas/            # Schemas de validação Zod para formulários e requisições
│   ├── types/              # Definições de tipos TypeScript globais e interfaces do banco
│   └── styles/             # Arquivos de estilo global e configurações CSS
├── tailwind.config.ts      # Configuração do Tailwind CSS
├── tsconfig.json           # Configuração do compilador TypeScript
└── package.json            # Dependências e scripts do projeto
```

---

## 2. Padrões de Desenvolvimento e Princípios
- **Clean Architecture:** Independência de frameworks e banco de dados nas camadas de negócio. A lógica de aplicação reside primariamente em *Server Actions* e *Services*, mantendo a camada de visualização limpa.
- **Feature-First Architecture:** As funcionalidades complexas e isoladas (`booking`, `admin`, `auth`) são desenvolvidas dentro de seus respectivos subdiretórios em `src/features/`. Cada feature encapsula seus próprios subcomponentes, tipos e helpers locais, evitando o acoplamento do diretório global de componentes.
- **Princípios SOLID:**
  - *Single Responsibility Principle (SRP):* Cada componente e Server Action executa apenas uma tarefa lógica clara.
  - *Open/Closed Principle (OCP):* Componentes de UI abertos para extensão (via props e classes Tailwind combinadas com `cn()`), mas fechados para modificação direta.
  - *Dependency Inversion Principle (DIP):* Acesso ao banco de dados sempre através das abstrações do cliente Supabase pré-configurado, sem acoplamento rígido de queries dentro dos componentes visuais.

---

## 3. Estratégia de Componentização (Server vs. Client Components)
- **React Server Components (RSC):** Utilizados por padrão para todas as estruturas de layout, cabeçalhos, rodapés, listagens estáticas de serviços e otimização de SEO. Permitem o carregamento rápido de dados diretamente do Supabase no lado do servidor, sem necessidade de requisições adicionais via HTTP Client (fetch/axios) pelo navegador.
- **Client Components (`"use client"`):** Utilizados estritamente onde há interatividade do usuário, tais como:
  - Formulários com validação do lado do cliente (Zod + React Hook Form).
  - Fluxo em etapas de agendamento (controle de estado local `currentStep`).
  - Efeitos visuais complexos, interações e orquestração de animações (Framer Motion, GSAP).
  - Visualizadores interativos 3D baseados em WebGL/Three.js.
  - Listeners de canais do Supabase Realtime.
- **Server Actions:** Todas as escritas, alterações e exclusões de dados (agendamentos, atualizações cadastrais, criação de serviços) devem ser feitas via *Server Actions* declaradas em `src/actions/`. Elas fornecem segurança nativa contra adulteração de parâmetros, validação automática de esquemas via Zod e facilidade de revalidação de rotas e cache através de `revalidatePath()`.
