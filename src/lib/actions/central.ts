"use server";

import { revalidatePath } from "next/cache";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import {
  centralConfig,
  centralContas,
  centralDemandas,
  centralPlanos,
  centralProspects,
} from "@/lib/db/schema/central";
import { ETAPAS_FUNIL_AGENCIA, type ContaCliente, type Demanda, type Prospect } from "@/lib/mocks/central";
import { NICHOS, type Nicho } from "@/lib/nichos/presets";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

/**
 * RBAC de PAPEL (central-contas = só "orbital") fica no cliente + Shell enquanto
 * getSessao é demo (devolve sempre "dono", que não tem central-contas — guardar
 * aqui rejeitaria o próprio demo). Igual às páginas do Central (ver contas/page.tsx):
 * quando o login real existir e getSessao devolver o papel, trocar `exigirSessao`
 * por temPermissao(sessao, "central-contas:...").
 */
async function exigirSessao() {
  const sessao = await getSessao();
  return sessao ? SISTEMA : null;
}

/** Avatares das contas novas — mesma ordem/tokens do protótipo. */
const CORES = ["var(--primario)", "var(--sucesso)", "var(--atencao)", "var(--ciano)", "var(--erro)"];

export interface RespostaConta {
  ok: boolean;
  conta?: ContaCliente;
  aviso?: string;
}

/** Whitelist REAL dos segmentos (chaves de NICHOS) — z.enum evita o bypass do
 *  operador `in` (que enxerga props herdadas: "constructor", "__proto__"…). */
const SEGMENTOS = Object.keys(NICHOS) as [Nicho, ...Nicho[]];

const novaContaSchema = z.object({
  nome: z.string(),
  email: z.string(),
  segmento: z.enum(SEGMENTOS),
  plano: z.string(),
});

/** Cria uma conta de cliente (registro da agência). */
export async function criarContaClienteAction(dados: unknown): Promise<RespostaConta> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  const parsed = novaContaSchema.safeParse(dados);
  if (!parsed.success) return { ok: false, aviso: "Dados inválidos." };
  const d = parsed.data;
  if (!d.nome.trim()) return { ok: false, aviso: "Informe o nome da empresa." };
  // Preço vem do catálogo REAL (central_planos), nunca do cliente.
  const [plano] = await db
    .select({ nome: centralPlanos.nome, preco: centralPlanos.preco })
    .from(centralPlanos)
    .where(and(eq(centralPlanos.nome, d.plano), eq(centralPlanos.is_deleted, false)))
    .limit(1);
  if (!plano) return { ok: false, aviso: "Plano inválido." };

  const iniciais =
    d.nome
      .trim()
      .split(/\s+/)
      .map((p) => p[0] ?? "")
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?";

  const total = await db.select({ id: centralContas.id }).from(centralContas).where(eq(centralContas.is_deleted, false));
  const chave = crypto.randomUUID();
  const cor = CORES[total.length % CORES.length] ?? CORES[0]!;

  const [nova] = await db
    .insert(centralContas)
    .values({
      chave,
      nome: d.nome.trim(),
      iniciais,
      cor,
      segmento: d.segmento,
      plano: plano.nome,
      mrr: plano.preco,
      usuarios: 1,
      desde: "jul/2026",
      saude: "ok",
      pagamento: "Em dia",
      proxima_cobranca: "13/08",
      fatura: "Aberta",
      fatura_venc: "vence 13/08",
      modified_by: SISTEMA,
    })
    .returning({ chave: centralContas.chave });

  revalidatePath("/central/contas");
  const conta: ContaCliente = {
    id: nova!.chave,
    nome: d.nome.trim(),
    iniciais,
    cor,
    segmento: d.segmento,
    plano: plano.nome,
    mrr: plano.preco,
    usuarios: 1,
    desde: "jul/2026",
    saude: "ok",
    pagamento: "Em dia",
    proximaCobranca: "13/08",
    fatura: "Aberta",
    faturaVenc: "vence 13/08",
  };
  return { ok: true, conta };
}

export interface RespostaPlano {
  ok: boolean;
  plano?: string;
  mrr?: number;
  aviso?: string;
}

/** Cicla a conta para o PRÓXIMO plano do catálogo (o servidor decide qual). */
export async function trocarPlanoAction(chave: string): Promise<RespostaPlano> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  if (typeof chave !== "string" || !chave.trim()) return { ok: false, aviso: "Conta inválida." };

  const [atual] = await db
    .select({ plano: centralContas.plano })
    .from(centralContas)
    .where(and(eq(centralContas.chave, chave), eq(centralContas.is_deleted, false)))
    .limit(1);
  if (!atual) return { ok: false, aviso: "Conta não encontrada." };

  // Cicla no catálogo REAL (central_planos), na ordem de cadastro.
  const planos = await db
    .select({ nome: centralPlanos.nome, preco: centralPlanos.preco })
    .from(centralPlanos)
    .where(eq(centralPlanos.is_deleted, false))
    .orderBy(asc(centralPlanos.created_at));
  if (planos.length === 0) return { ok: false, aviso: "Nenhum plano cadastrado." };
  const idx = planos.findIndex((p) => p.nome === atual.plano);
  const proximo = planos[(idx + 1) % planos.length];
  if (!proximo) return { ok: false, aviso: "Plano inválido." };

  await db
    .update(centralContas)
    .set({ plano: proximo.nome, mrr: proximo.preco, updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(centralContas.chave, chave), eq(centralContas.is_deleted, false)));

  revalidatePath("/central/contas");
  return { ok: true, plano: proximo.nome, mrr: proximo.preco };
}

export interface RespostaSimples {
  ok: boolean;
  aviso?: string;
}

/** Suspende/reativa o acesso de uma conta de cliente. */
export async function alternarSuspensaoAction(chave: string, suspensa: boolean): Promise<RespostaSimples> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  if (typeof chave !== "string" || !chave.trim() || typeof suspensa !== "boolean") {
    return { ok: false, aviso: "Dados inválidos." };
  }

  const r = await db
    .update(centralContas)
    .set({ suspensa, updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(centralContas.chave, chave), eq(centralContas.is_deleted, false)))
    .returning({ chave: centralContas.chave });

  if (r.length === 0) return { ok: false, aviso: "Conta não encontrada." };
  revalidatePath("/central/contas");
  return { ok: true };
}

/** Marca a fatura de uma conta como paga (Em dia). Data no fuso de negócio UTC-3. */
export async function marcarFaturaPagaAction(chave: string): Promise<RespostaSimples> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  if (typeof chave !== "string" || !chave.trim()) return { ok: false, aviso: "Conta inválida." };

  const hoje = new Date().toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
  const r = await db
    .update(centralContas)
    .set({
      fatura: "Paga",
      pagamento: "Em dia",
      fatura_venc: `paga em ${hoje}`,
      updated_at: new Date(),
      modified_by: SISTEMA,
    })
    .where(and(eq(centralContas.chave, chave), eq(centralContas.is_deleted, false)))
    .returning({ chave: centralContas.chave });

  if (r.length === 0) return { ok: false, aviso: "Conta não encontrada." };
  revalidatePath("/central/faturamento");
  return { ok: true };
}

/* --------------------------------- Planos --------------------------------- */

/** Teto de preço de plano (int em reais): R$ 1 milhão. */
const PRECO_MAX = 1_000_000;

/** Salva o preço de um plano do catálogo (edição inline). */
export async function salvarPrecoPlanoAction(chave: string, preco: number): Promise<RespostaSimples> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  if (typeof chave !== "string" || !chave.trim()) return { ok: false, aviso: "Plano inválido." };
  if (!Number.isInteger(preco) || preco <= 0 || preco > PRECO_MAX) {
    return { ok: false, aviso: "Informe um preço válido." };
  }
  const r = await db
    .update(centralPlanos)
    .set({ preco, updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(centralPlanos.chave, chave), eq(centralPlanos.is_deleted, false)))
    .returning({ chave: centralPlanos.chave });
  if (r.length === 0) return { ok: false, aviso: "Plano não encontrado." };
  revalidatePath("/central/planos");
  return { ok: true };
}

/** Liga/desliga um módulo num plano (persistido como JSON de string[]). */
export async function alternarModuloPlanoAction(chave: string, modulo: string): Promise<RespostaSimples> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  if (typeof chave !== "string" || !chave.trim() || typeof modulo !== "string" || !modulo.trim()) {
    return { ok: false, aviso: "Dados inválidos." };
  }
  const [plano] = await db
    .select({ modulos: centralPlanos.modulos, updated_at: centralPlanos.updated_at })
    .from(centralPlanos)
    .where(and(eq(centralPlanos.chave, chave), eq(centralPlanos.is_deleted, false)))
    .limit(1);
  if (!plano) return { ok: false, aviso: "Plano não encontrado." };

  let atuais: string[];
  try {
    const v = JSON.parse(plano.modulos);
    atuais = Array.isArray(v) ? v.filter((m): m is string => typeof m === "string") : [];
  } catch {
    atuais = [];
  }
  const proximos = atuais.includes(modulo) ? atuais.filter((m) => m !== modulo) : [...atuais, modulo];

  // Optimistic locking: o WHERE compara o updated_at lido (read-modify-write de
  // JSON). 0 linhas = alguém tocou o mesmo plano no meio → conflito, sem lost update.
  const r = await db
    .update(centralPlanos)
    .set({ modulos: JSON.stringify(proximos), updated_at: new Date(), modified_by: SISTEMA })
    .where(
      and(
        eq(centralPlanos.chave, chave),
        eq(centralPlanos.is_deleted, false),
        eq(centralPlanos.updated_at, plano.updated_at),
      ),
    )
    .returning({ chave: centralPlanos.chave });
  if (r.length === 0) return { ok: false, aviso: "Conflito — recarregue e tente de novo." };
  revalidatePath("/central/planos");
  return { ok: true };
}

/* -------------------------------- Demandas -------------------------------- */

/** Assume/responde uma demanda (Aberta → Em atendimento + responsável). */
export async function assumirDemandaAction(chave: string, responsavel: string): Promise<RespostaSimples> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  if (typeof chave !== "string" || !chave.trim() || typeof responsavel !== "string" || !responsavel.trim()) {
    return { ok: false, aviso: "Dados inválidos." };
  }
  const r = await db
    .update(centralDemandas)
    .set({ status: "Em atendimento", responsavel: responsavel.trim(), updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(centralDemandas.chave, chave), eq(centralDemandas.is_deleted, false)))
    .returning({ chave: centralDemandas.chave });
  if (r.length === 0) return { ok: false, aviso: "Demanda não encontrada." };
  revalidatePath("/central/demandas");
  return { ok: true };
}

/* --------------------------------- Funil ---------------------------------- */

/** Move um prospect para outra etapa (drag). */
export async function moverProspectAction(chave: string, etapa: number): Promise<RespostaSimples> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  if (typeof chave !== "string" || !chave.trim()) return { ok: false, aviso: "Prospect inválido." };
  if (!Number.isInteger(etapa) || etapa < 0 || etapa >= ETAPAS_FUNIL_AGENCIA.length) {
    return { ok: false, aviso: "Etapa inválida." };
  }
  const r = await db
    .update(centralProspects)
    .set({ etapa, quando: "agora", updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(centralProspects.chave, chave), eq(centralProspects.is_deleted, false)))
    .returning({ chave: centralProspects.chave });
  if (r.length === 0) return { ok: false, aviso: "Prospect não encontrado." };
  revalidatePath("/central/funil");
  return { ok: true };
}

const novoProspectSchema = z.object({
  nome: z.string(),
  mrrPotencial: z.number(),
  origem: z.string(),
  responsavel: z.string(),
  etapa: z.number().int().min(0).max(ETAPAS_FUNIL_AGENCIA.length - 1),
});

export interface RespostaProspect {
  ok: boolean;
  prospect?: Prospect;
  aviso?: string;
}

/** Cadastra um prospect no funil da agência. */
export async function criarProspectAction(dados: unknown): Promise<RespostaProspect> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  const parsed = novoProspectSchema.safeParse(dados);
  if (!parsed.success) return { ok: false, aviso: "Dados inválidos." };
  const d = parsed.data;
  if (!d.nome.trim()) return { ok: false, aviso: "Informe o nome do prospect." };
  if (!(d.mrrPotencial >= 0) || d.mrrPotencial > PRECO_MAX) return { ok: false, aviso: "MRR inválido." };

  const chave = crypto.randomUUID();
  await db.insert(centralProspects).values({
    chave,
    nome: d.nome.trim(),
    etapa: d.etapa,
    mrr_potencial: Math.round(d.mrrPotencial),
    origem: d.origem,
    responsavel: d.responsavel,
    quando: "agora",
    modified_by: SISTEMA,
  });
  revalidatePath("/central/funil");
  const prospect: Prospect = {
    id: chave,
    nome: d.nome.trim(),
    etapa: d.etapa,
    mrrPotencial: Math.round(d.mrrPotencial),
    origem: d.origem,
    responsavel: d.responsavel,
    quando: "agora",
  };
  return { ok: true, prospect };
}

/* ------------------------------ Config do HUB ------------------------------ */

/** Colunas booleanas do config, mapeadas pelo nome que a UI usa. */
const CAMPO_CONFIG = {
  manutencao: "manutencao",
  novasContas: "novas_contas",
  beta: "beta",
} as const;

/** Liga/desliga uma flag de sistema do HUB (manutenção/novas contas/beta). */
export async function salvarConfigHubAction(campo: string, valor: boolean): Promise<RespostaSimples> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  // hasOwnProperty (não `in`): evita props herdadas ("constructor"/"__proto__")
  // caírem no ramo default do map e togarem a flag errada.
  if (!Object.prototype.hasOwnProperty.call(CAMPO_CONFIG, campo) || typeof valor !== "boolean") {
    return { ok: false, aviso: "Dados inválidos." };
  }
  const set =
    campo === "manutencao"
      ? { manutencao: valor }
      : campo === "novasContas"
        ? { novas_contas: valor }
        : { beta: valor };

  const r = await db
    .update(centralConfig)
    .set({ ...set, updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(centralConfig.chave, "hub"), eq(centralConfig.is_deleted, false)))
    .returning({ chave: centralConfig.chave });
  if (r.length === 0) return { ok: false, aviso: "Config do HUB não encontrada." };
  revalidatePath("/central/hub");
  return { ok: true };
}

/** Salva o domínio base do HUB. */
export async function salvarDominioHubAction(dominio: string): Promise<RespostaSimples> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  const valor = typeof dominio === "string" ? dominio.trim() : "";
  if (valor.length < 3 || valor.length > 253) return { ok: false, aviso: "Informe um domínio válido." };

  const r = await db
    .update(centralConfig)
    .set({ dominio_base: valor, updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(centralConfig.chave, "hub"), eq(centralConfig.is_deleted, false)))
    .returning({ chave: centralConfig.chave });
  if (r.length === 0) return { ok: false, aviso: "Config do HUB não encontrada." };
  revalidatePath("/central/hub");
  return { ok: true };
}
