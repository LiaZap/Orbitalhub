import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  centralConfig,
  centralContas,
  centralDemandas,
  centralPlanos,
  centralProspects,
} from "@/lib/db/schema/central";
import type {
  ContaCliente,
  Demanda,
  PlanoHub,
  Prospect,
  SaudeConta,
  StatusDemanda,
  StatusFatura,
  StatusPagamento,
  TipoDemanda,
} from "@/lib/mocks/central";

/**
 * Contas de clientes da agência (registro global — sem tenant). Soft-delete,
 * ordem de cadastro. Retorna também o mapa de suspensas (o status Ativa/Suspensa
 * é separado da saúde/pagamento na UI).
 */
export async function listarContasClientes(): Promise<{
  contas: ContaCliente[];
  suspensas: Record<string, boolean>;
}> {
  const linhas = await db
    .select()
    .from(centralContas)
    .where(eq(centralContas.is_deleted, false))
    .orderBy(asc(centralContas.created_at));

  const suspensas: Record<string, boolean> = {};
  const contas = linhas.map((c) => {
    if (c.suspensa) suspensas[c.chave] = true;
    return {
      id: c.chave,
      nome: c.nome,
      iniciais: c.iniciais,
      cor: c.cor,
      segmento: c.segmento,
      plano: c.plano,
      mrr: c.mrr,
      usuarios: c.usuarios,
      desde: c.desde,
      saude: c.saude as SaudeConta,
      saudeMsg: c.saude_msg ?? undefined,
      pagamento: c.pagamento as StatusPagamento,
      proximaCobranca: c.proxima_cobranca,
      fatura: c.fatura as StatusFatura,
      faturaVenc: c.fatura_venc,
    };
  });

  return { contas, suspensas };
}

/** "[\"Painel\",...]" → string[] (malformado → []). */
function parseModulos(json: string): string[] {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((m): m is string => typeof m === "string") : [];
  } catch {
    return [];
  }
}

/** Catálogo de planos do HUB (fonte única). Ordem de cadastro (Essencial→Enterprise). */
export async function listarPlanos(): Promise<PlanoHub[]> {
  const linhas = await db
    .select()
    .from(centralPlanos)
    .where(eq(centralPlanos.is_deleted, false))
    .orderBy(asc(centralPlanos.created_at));

  return linhas.map((p) => ({ id: p.chave, nome: p.nome, preco: p.preco, modulos: parseModulos(p.modulos) }));
}

/** Demandas dos clientes (fila da Equipe Orbital). Ordem de cadastro (t1…t4). */
export async function listarDemandas(): Promise<Demanda[]> {
  const linhas = await db
    .select()
    .from(centralDemandas)
    .where(eq(centralDemandas.is_deleted, false))
    .orderBy(asc(centralDemandas.created_at));

  return linhas.map((d) => ({
    id: d.chave,
    conta: d.conta,
    iniciais: d.iniciais,
    cor: d.cor,
    titulo: d.titulo,
    tipo: d.tipo as TipoDemanda,
    status: d.status as StatusDemanda,
    quando: d.quando,
    responsavel: d.responsavel,
  }));
}

/** Prospects do funil da agência. Ordem de cadastro. */
export async function listarProspects(): Promise<Prospect[]> {
  const linhas = await db
    .select()
    .from(centralProspects)
    .where(eq(centralProspects.is_deleted, false))
    .orderBy(asc(centralProspects.created_at));

  return linhas.map((p) => ({
    id: p.chave,
    nome: p.nome,
    etapa: p.etapa,
    mrrPotencial: p.mrr_potencial,
    origem: p.origem,
    responsavel: p.responsavel,
    quando: p.quando,
  }));
}

export interface ConfigHub {
  manutencao: boolean;
  novasContas: boolean;
  beta: boolean;
  dominio: string;
}

const CONFIG_HUB_PADRAO: ConfigHub = {
  manutencao: false,
  novasContas: true,
  beta: false,
  dominio: "hub.agenciaorbital.app",
};

/** Config do HUB (flags de sistema + domínio base). Single-row; defaults se vazio. */
export async function lerConfigHub(): Promise<ConfigHub> {
  const [c] = await db
    .select()
    .from(centralConfig)
    .where(and(eq(centralConfig.chave, "hub"), eq(centralConfig.is_deleted, false)))
    .limit(1);
  if (!c) return CONFIG_HUB_PADRAO;
  return {
    manutencao: c.manutencao,
    novasContas: c.novas_contas,
    beta: c.beta,
    dominio: c.dominio_base || CONFIG_HUB_PADRAO.dominio,
  };
}
