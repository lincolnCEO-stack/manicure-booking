"use server";

import { createClient } from "@/lib/supabase/server";

export interface Servico {
  id: string;
  categoria_id: string;
  nome: string;
  descricao: string;
  duracao_minutos: number;
  preco: number;
}

export interface Profissional {
  id: string;
  nome: string;
  biografia: string;
  url_avatar?: string;
  cor_identificacao: string;
}

// Dados Mocks de Altíssimo Padrão para fallback caso o Supabase não esteja conectado
const mockServicos: Servico[] = [
  {
    id: "s1",
    categoria_id: "cat-1",
    nome: "Manicure Clássica Premium",
    descricao: "Cutilagem minuciosa e esmaltação tradicional com acabamento ultra brilho e massagem nas mãos.",
    duracao_minutos: 40,
    preco: 75.00,
  },
  {
    id: "s2",
    categoria_id: "cat-1",
    nome: "Esmaltação em Gel de Luxo",
    descricao: "Esmaltação com secagem em cabine LED/UV, durabilidade de até 21 dias com brilho cristalino intacto.",
    duracao_minutos: 60,
    preco: 120.00,
  },
  {
    id: "s3",
    categoria_id: "cat-2",
    nome: "SPA Pedicure Completo",
    descricao: "Imersão em sais relaxantes, esfoliação de damasco, cutilagem profunda, hidratação a laser e esmaltação.",
    duracao_minutos: 70,
    preco: 140.00,
  },
  {
    id: "s4",
    categoria_id: "cat-3",
    nome: "Alongamento em Fibra de Vidro",
    descricao: "Extensão de unha esculpida com fibra importada de alta resistência. Acabamento fino e natural.",
    duracao_minutos: 120,
    preco: 240.00,
  },
];

const mockProfissionais: Profissional[] = [
  {
    id: "p1",
    nome: "Mariana Silva",
    biografia: "Master Nail Artist especializada em cutículas russas e decoração fina com 7 anos de experiência.",
    cor_identificacao: "#E0115F",
  },
  {
    id: "p2",
    nome: "Caroline Souza",
    biografia: "Especialista em alongamento e formatos complexos (Stiletto e Coffin) com certificação europeia.",
    cor_identificacao: "#FF2E93",
  },
  {
    id: "p3",
    nome: "Gabriela Santos",
    biografia: "Podóloga e manicure SPA dedicada a tratamentos reconstrutivos e esmaltação clássica.",
    cor_identificacao: "#4A373B",
  },
];

export async function getServicos() {
  const isConfigured =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://placeholder-url.supabase.co";

  if (!isConfigured) {
    return { success: true, data: mockServicos };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("servicos")
      .select("*")
      .eq("ativo", true);

    if (error) throw error;
    return { success: true, data: data as Servico[] };
  } catch (err) {
    const error = err as Error;
    return { success: false, error: error.message, data: mockServicos };
  }
}

export async function getProfissionais() {
  const isConfigured =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://placeholder-url.supabase.co";

  if (!isConfigured) {
    return { success: true, data: mockProfissionais };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("profissionais")
      .select("*")
      .eq("ativo", true);

    if (error) throw error;
    return { success: true, data: data as Profissional[] };
  } catch (err) {
    const error = err as Error;
    return { success: false, error: error.message, data: mockProfissionais };
  }
}
