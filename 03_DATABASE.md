# 03_DATABASE - MODELAGEM E SEGURANÇA DO BANCO DE DADOS (SUPABASE / POSTGRESQL)

## 1. Esquema de Tabelas Relacionais (PostgreSQL)

O banco de dados é hospedado no Supabase (PostgreSQL). Abaixo está a modelagem detalhada em código SQL para criação de todas as tabelas, índices e restrições integradas.

```sql
-- Habilitar a extensão UUID se não estiver ativa
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================================
-- 1. CATEGORIAS DE SERVIÇOS
-- =========================================================================
CREATE TABLE categorias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(100) NOT NULL UNIQUE,
    descricao TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 2. SERVIÇOS
-- =========================================================================
CREATE TABLE servicos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    categoria_id UUID REFERENCES categorias(id) ON DELETE RESTRICT,
    nome VARCHAR(150) NOT NULL,
    descricao TEXT,
    duracao_minutos INTEGER NOT NULL CHECK (duracao_minutos > 0),
    preco DECIMAL(10,2) NOT NULL CHECK (preco >= 0),
    url_imagem VARCHAR(255),
    ativo BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 3. PERFIS DE CLIENTES (Ligado ao Supabase Auth.users)
-- =========================================================================
CREATE TABLE clientes (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(150) NOT NULL,
    telefone VARCHAR(20),
    email VARCHAR(150) NOT NULL UNIQUE,
    url_avatar VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 4. PROFISSIONAIS (Ligado ao Supabase Auth.users)
-- =========================================================================
CREATE TABLE profissionais (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    biografia TEXT,
    url_avatar VARCHAR(255),
    cor_identificacao VARCHAR(7) DEFAULT '#E0115F', -- Hex da cor da agenda
    ativo BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 5. ADMINISTRADORES (Ligado ao Supabase Auth.users)
-- =========================================================================
CREATE TABLE admins (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 6. HORÁRIOS DE TRABALHO PADRÃO DO PROFISSIONAL
-- =========================================================================
CREATE TABLE horarios_trabalho (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profissional_id UUID REFERENCES profissionais(id) ON DELETE CASCADE NOT NULL,
    dia_semana INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6), -- 0=Domingo, 6=Sábado
    hora_inicio TIME NOT NULL,
    hora_fim TIME NOT NULL,
    hora_almoco_inicio TIME,
    hora_almoco_fim TIME,
    CONSTRAINT chk_horarios CHECK (hora_inicio < hora_fim),
    CONSTRAINT chk_almoco CHECK (hora_almoco_inicio < hora_almoco_fim),
    UNIQUE (profissional_id, dia_semana)
);

-- =========================================================================
-- 7. FERIADOS E BLOQUEIOS GLOBAIS DE AGENDA
-- =========================================================================
CREATE TABLE feriados (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    data DATE NOT NULL UNIQUE,
    descricao VARCHAR(150) NOT NULL,
    bloqueia_agenda BOOLEAN DEFAULT true NOT NULL
);

-- =========================================================================
-- 8. AGENDA INDIVIDUAL / BLOQUEIOS ESPECÍFICOS DO PROFISSIONAL
-- =========================================================================
CREATE TABLE agenda (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profissional_id UUID REFERENCES profissionais(id) ON DELETE CASCADE NOT NULL,
    data DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fim TIME NOT NULL,
    motivo VARCHAR(200) NOT NULL, -- Ex: "Férias", "Consulta Médica", "Bloqueio Manual"
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 9. AGENDAMENTOS
-- =========================================================================
CREATE TABLE agendamentos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cliente_id UUID REFERENCES clientes(id) ON DELETE RESTRICT NOT NULL,
    profissional_id UUID REFERENCES profissionais(id) ON DELETE RESTRICT NOT NULL,
    servico_id UUID REFERENCES servicos(id) ON DELETE RESTRICT NOT NULL,
    data DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fim TIME NOT NULL,
    status VARCHAR(50) DEFAULT 'pendente' NOT NULL CHECK (status IN ('pendente', 'confirmado', 'cancelado', 'concluido')),
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT chk_agendamento_horarios CHECK (hora_inicio < hora_fim)
);

-- =========================================================================
-- 10. PAGAMENTOS
-- =========================================================================
CREATE TABLE pagamentos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agendamento_id UUID REFERENCES agendamentos(id) ON DELETE CASCADE NOT NULL UNIQUE,
    valor DECIMAL(10,2) NOT NULL CHECK (valor >= 0),
    metodo_pagamento VARCHAR(50) NOT NULL CHECK (metodo_pagamento IN ('pix', 'cartao_credito', 'dinheiro')),
    status VARCHAR(50) DEFAULT 'pendente' NOT NULL CHECK (status IN ('pendente', 'pago', 'reembolsado', 'falhado')),
    transacao_gateway_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 11. DEPOIMENTOS
-- =========================================================================
CREATE TABLE depoimentos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE NOT NULL,
    servico_id UUID REFERENCES servicos(id) ON DELETE CASCADE,
    nota INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
    comentario TEXT,
    aprovado BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 12. GALERIA (Fotos de inspiração e trabalhos concluídos)
-- =========================================================================
CREATE TABLE galeria (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profissional_id UUID REFERENCES profissionais(id) ON DELETE SET NULL,
    url_imagem VARCHAR(255) NOT NULL,
    titulo VARCHAR(150),
    tags VARCHAR(50)[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 13. NOTIFICAÇÕES
-- =========================================================================
CREATE TABLE notificacoes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL, -- UUID de auth.users (Cliente, Profissional ou Admin)
    titulo VARCHAR(200) NOT NULL,
    mensagem TEXT NOT NULL,
    lida BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 14. LOGS DO SISTEMA (Auditoria)
-- =========================================================================
CREATE TABLE logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID, -- NULL se for evento de sistema sem autenticação
    acao VARCHAR(100) NOT NULL,
    detalhes JSONB,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 15. CONFIGURAÇÕES GLOBAIS DO SISTEMA
-- =========================================================================
CREATE TABLE configuracoes (
    chave VARCHAR(100) PRIMARY KEY,
    valor JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- ÍNDICES DE PERFORMANCE CRÍTICOS
-- =========================================================================
CREATE INDEX idx_agendamentos_busca ON agendamentos (profissional_id, data, status);
CREATE INDEX idx_agendamentos_cliente ON agendamentos (cliente_id);
CREATE INDEX idx_agenda_bloqueio ON agenda (profissional_id, data);
```

---

## 2. Camada de Segurança (Row Level Security - RLS)

Todas as tabelas do Supabase devem possuir RLS ativado para prevenir vazamento e manipulação de dados por agentes externos não autorizados.

```sql
-- Ativar RLS para as tabelas críticas
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE profissionais ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE agendamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pagamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE horarios_trabalho ENABLE ROW LEVEL SECURITY;
ALTER TABLE agenda ENABLE ROW LEVEL SECURITY;
ALTER TABLE notificacoes ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- 1. POLÍTICAS PARA "CLIENTES"
-- =========================================================================
CREATE POLICY "Clientes podem ler seu próprio perfil" 
    ON clientes FOR SELECT 
    USING (auth.uid() = id);

CREATE POLICY "Clientes podem atualizar seu próprio perfil" 
    ON clientes FOR UPDATE 
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- =========================================================================
-- 2. POLÍTICAS PARA "AGENDAMENTOS"
-- =========================================================================
CREATE POLICY "Clientes visualizam seus próprios agendamentos"
    ON agendamentos FOR SELECT
    USING (auth.uid() = cliente_id);

CREATE POLICY "Clientes criam seus próprios agendamentos"
    ON agendamentos FOR INSERT
    WITH CHECK (auth.uid() = cliente_id);

CREATE POLICY "Clientes atualizam seus próprios agendamentos pendentes"
    ON agendamentos FOR UPDATE
    USING (auth.uid() = cliente_id AND status = 'pendente');

CREATE POLICY "Profissionais visualizam agendamentos vinculados a eles"
    ON agendamentos FOR SELECT
    USING (auth.uid() = profissional_id);

CREATE POLICY "Profissionais atualizam agendamentos vinculados a eles"
    ON agendamentos FOR UPDATE
    USING (auth.uid() = profissional_id)
    WITH CHECK (auth.uid() = profissional_id);

CREATE POLICY "Admins possuem controle total de agendamentos"
    ON agendamentos FOR ALL
    USING (EXISTS (SELECT 1 FROM admins WHERE id = auth.uid()));

-- =========================================================================
-- 3. POLÍTICAS PARA "PAGAMENTOS"
-- =========================================================================
CREATE POLICY "Clientes visualizam seus próprios pagamentos"
    ON pagamentos FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM agendamentos 
        WHERE agendamentos.id = pagamentos.agendamento_id 
        AND agendamentos.cliente_id = auth.uid()
    ));

CREATE POLICY "Admins possuem controle total de pagamentos"
    ON pagamentos FOR ALL
    USING (EXISTS (SELECT 1 FROM admins WHERE id = auth.uid()));

-- =========================================================================
-- 4. POLÍTICAS PARA "NOTIFICAÇÕES"
-- =========================================================================
CREATE POLICY "Usuários leem suas próprias notificações"
    ON notificacoes FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Usuários marcam suas notificações como lidas"
    ON notificacoes FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
```
