-- Migration de Inicialização - Banco de Dados de Agendamento Manicure/Pedicure Premium
-- Salvar em: supabase/migrations/20260629_init.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================================
-- 1. TABELAS
-- =========================================================================

-- Categorias de Serviços
CREATE TABLE IF NOT EXISTS categorias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(100) NOT NULL UNIQUE,
    descricao TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Serviços cadastrados
CREATE TABLE IF NOT EXISTS servicos (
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

-- Perfis dos clientes
CREATE TABLE IF NOT EXISTS clientes (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(150) NOT NULL,
    telefone VARCHAR(20),
    email VARCHAR(150) NOT NULL UNIQUE,
    url_avatar VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Profissionais de Estética
CREATE TABLE IF NOT EXISTS profissionais (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    biografia TEXT,
    url_avatar VARCHAR(255),
    cor_identificacao VARCHAR(7) DEFAULT '#E0115F',
    ativo BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Administradores
CREATE TABLE IF NOT EXISTS admins (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Horários de Trabalho Padrão do Profissional
CREATE TABLE IF NOT EXISTS horarios_trabalho (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profissional_id UUID REFERENCES profissionais(id) ON DELETE CASCADE NOT NULL,
    dia_semana INTEGER NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
    hora_inicio TIME NOT NULL,
    hora_fim TIME NOT NULL,
    hora_almoco_inicio TIME,
    hora_almoco_fim TIME,
    CONSTRAINT chk_horarios CHECK (hora_inicio < hora_fim),
    CONSTRAINT chk_almoco CHECK (hora_almoco_inicio < hora_almoco_fim),
    UNIQUE (profissional_id, dia_semana)
);

-- Agendamentos Efetuados
CREATE TABLE IF NOT EXISTS agendamentos (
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

-- Pagamentos realizados
CREATE TABLE IF NOT EXISTS pagamentos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agendamento_id UUID REFERENCES agendamentos(id) ON DELETE CASCADE NOT NULL UNIQUE,
    valor DECIMAL(10,2) NOT NULL CHECK (valor >= 0),
    metodo_pagamento VARCHAR(50) NOT NULL CHECK (metodo_pagamento IN ('pix', 'cartao_credito', 'dinheiro')),
    status VARCHAR(50) DEFAULT 'pendente' NOT NULL CHECK (status IN ('pendente', 'pago', 'reembolsado', 'falhado')),
    transacao_gateway_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- 2. ÍNDICES DE PERFORMANCE CRÍTICOS
-- =========================================================================
CREATE INDEX IF NOT EXISTS idx_agendamentos_busca ON agendamentos (profissional_id, data, status);
CREATE INDEX IF NOT EXISTS idx_agendamentos_cliente ON agendamentos (cliente_id);

-- =========================================================================
-- 3. FUNÇÃO PL/PGSQL ATÔMICA (PREVENÇÃO DE OVERBOOKING)
-- =========================================================================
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
    -- 1. Obter a duração do serviço selecionado
    SELECT duracao_minutos INTO v_duracao FROM servicos WHERE id = p_servico_id AND ativo = true;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Serviço inválido ou inativo.';
    END IF;

    -- 2. Calcular o término
    v_hora_fim := (p_hora_inicio + (v_duracao || ' minutes')::INTERVAL)::TIME;

    -- 3. Bloqueio de escrita para concorrência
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
        RAISE EXCEPTION 'O profissional selecionado já possui um agendamento ou bloqueio concorrente neste período.';
    END IF;

    -- 4. Inserir
    INSERT INTO agendamentos (cliente_id, profissional_id, servico_id, data, hora_inicio, hora_fim, status, observacoes)
    VALUES (p_cliente_id, p_profissional_id, p_servico_id, p_data, p_hora_inicio, v_hora_fim, 'confirmado', p_observacoes)
    RETURNING id INTO v_agendamento_id;

    RETURN v_agendamento_id;
END;
$$ LANGUAGE plpgsql;

-- =========================================================================
-- 4. SEGURANÇA E POLÍTICAS RLS (Row Level Security)
-- =========================================================================
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE profissionais ENABLE ROW LEVEL SECURITY;
ALTER TABLE agendamentos ENABLE ROW LEVEL SECURITY;

-- Clientes
CREATE POLICY "Clientes visualizam seus próprios perfis" ON clientes FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Clientes atualizam seus próprios perfis" ON clientes FOR UPDATE USING (auth.uid() = id);

-- Agendamentos
CREATE POLICY "Clientes veem seus próprios agendamentos" ON agendamentos FOR SELECT USING (auth.uid() = cliente_id);
CREATE POLICY "Clientes inserem seus próprios agendamentos" ON agendamentos FOR INSERT WITH CHECK (auth.uid() = cliente_id);
CREATE POLICY "Clientes alteram seus agendamentos pendentes" ON agendamentos FOR UPDATE USING (auth.uid() = cliente_id AND status = 'pendente');
CREATE POLICY "Profissionais veem seus agendamentos" ON agendamentos FOR SELECT USING (auth.uid() = profissional_id);
CREATE POLICY "Admins controlam tudo" ON agendamentos FOR ALL USING (EXISTS (SELECT 1 FROM admins WHERE id = auth.uid()));
