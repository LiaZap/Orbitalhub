"use server";

import { revalidatePath } from "next/cache";
import { and, asc, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import { contasEmpresas, contasEmpresasBancos } from "@/lib/db/schema/financeiro";
import { contasLancamentos } from "@/lib/db/schema/financeiro-contas";
import { contasNotas } from "@/lib/db/schema/financeiro-notas";
import { contaAtualId } from "@/lib/auth/sessao";
import {
  criarConta,
  criarEmpresa,
  DETALHE_SALDO_MANUAL,
  type Conta,
  type ContaBancaria,
  type Empresa,
  type NovaEmpresa,
  type NovoLancamento,
} from "@/lib/mocks/financeiro";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

/** Teto do saldo (a coluna é int4 em centavos): ~R$ 21 milhões. Acima disso, rejeita. */
const SALDO_MAX_REAIS = 21_000_000;
function saldoValido(saldo: number): boolean {
  return Number.isFinite(saldo) && saldo >= 0 && saldo <= SALDO_MAX_REAIS;
}

export interface RespostaEmpresa {
  ok: boolean;
  empresa?: Empresa;
  aviso?: string;
}
export interface RespostaFin {
  ok: boolean;
  aviso?: string;
}

const novaEmpresaSchema = z.object({
  nome: z.string(),
  razao: z.string(),
  cnpj: z.string(),
  regime: z.enum(["Simples Nacional", "Lucro Presumido", "Lucro Real", "MEI"]),
  banco: z.string(),
  saldo: z.number(),
});

/** Guarda tenant + a empresa é do tenant (não deletada). `null` se não for. */
async function empresaDoTenant(empresaId: string, contaId: string): Promise<string | null> {
  const [e] = await db
    .select({ id: contasEmpresas.id })
    .from(contasEmpresas)
    .where(and(eq(contasEmpresas.id, empresaId), eq(contasEmpresas.conta_id, contaId), eq(contasEmpresas.is_deleted, false)))
    .limit(1);
  return e?.id ?? null;
}

/** A `loja` (chave) referencia uma empresa REAL do tenant? (integridade de dado).
 *  Compara só por `chave` — nunca por id (evita cast de uuid com valor forjado);
 *  empresa nova grava chave = seu id, então toda loja válida tem chave. */
async function lojaValidaDoTenant(loja: string, contaId: string): Promise<boolean> {
  const [e] = await db
    .select({ id: contasEmpresas.id })
    .from(contasEmpresas)
    .where(
      and(
        eq(contasEmpresas.conta_id, contaId),
        eq(contasEmpresas.is_deleted, false),
        eq(contasEmpresas.chave, loja),
      ),
    )
    .limit(1);
  return Boolean(e);
}

/** Cadastra uma empresa/loja (+ conta bancária opcional), persistido. */
export async function criarEmpresaAction(dados: NovaEmpresa): Promise<RespostaEmpresa> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "financeiro:criar")) {
    return { ok: false, aviso: "Você não pode cadastrar empresas." };
  }
  const parsed = novaEmpresaSchema.safeParse(dados);
  if (!parsed.success) return { ok: false, aviso: "Dados inválidos." };
  const d = parsed.data;
  if (!d.nome.trim()) return { ok: false, aviso: "Informe o nome da empresa." };
  if (d.banco.trim() && !saldoValido(d.saldo)) return { ok: false, aviso: "Saldo inválido." };

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  // Campos derivados (apelido/cor/tipo) reusam a MESMA regra do mock.
  const contagem = await db
    .select({ id: contasEmpresas.id })
    .from(contasEmpresas)
    .where(and(eq(contasEmpresas.conta_id, contaId), eq(contasEmpresas.is_deleted, false)));
  const derivada = criarEmpresa(d, new Array(contagem.length));

  // Gera o id para gravar chave = id (loja nova sem dado de relatório; chave nunca nula).
  const novoId = crypto.randomUUID();
  const [nova] = await db
    .insert(contasEmpresas)
    .values({
      id: novoId,
      conta_id: contaId,
      chave: novoId,
      nome: derivada.nome,
      apelido: derivada.apelido,
      tipo: derivada.tipo,
      razao: derivada.razao,
      cnpj: derivada.cnpj,
      ie: derivada.ie,
      regime: derivada.regime,
      cor: derivada.cor,
      modified_by: SISTEMA,
    })
    .returning({ id: contasEmpresas.id });

  const bancos: ContaBancaria[] = [];
  if (d.banco.trim() && nova) {
    await db.insert(contasEmpresasBancos).values({
      conta_id: contaId,
      empresa_id: nova.id,
      banco: d.banco.trim(),
      detalhe: DETALHE_SALDO_MANUAL,
      saldo_centavos: Math.round(d.saldo * 100),
      modified_by: SISTEMA,
    });
    bancos.push({ banco: d.banco.trim(), detalhe: DETALHE_SALDO_MANUAL, saldo: d.saldo });
  }

  revalidatePath("/financeiro");
  // Loja nova → chave = id do banco (sem dado de agregado no relatório).
  return { ok: true, empresa: { ...derivada, id: nova!.id, chave: nova!.id, bancos } };
}

/** Salva o saldo do banco na posição `indice` da empresa (edição inline "planilha"). */
export async function salvarSaldoAction(empresaId: string, indice: number, saldo: number): Promise<RespostaFin> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "financeiro:editar")) {
    return { ok: false, aviso: "Você não pode editar saldos." };
  }
  if (!Number.isInteger(indice) || indice < 0 || !saldoValido(saldo)) {
    return { ok: false, aviso: "Dados inválidos." };
  }
  const contaId = await contaAtualId();
  if (!contaId || !(await empresaDoTenant(empresaId, contaId))) {
    return { ok: false, aviso: "Empresa não encontrada." };
  }

  // ponytail: banco identificado pela ORDEM (created_at asc) — o mesmo índice que
  //   a UI usa; um bancoId explícito seria melhor se as contas puderem reordenar.
  const bancos = await db
    .select({ id: contasEmpresasBancos.id })
    .from(contasEmpresasBancos)
    .where(and(eq(contasEmpresasBancos.empresa_id, empresaId), eq(contasEmpresasBancos.conta_id, contaId), eq(contasEmpresasBancos.is_deleted, false)))
    .orderBy(asc(contasEmpresasBancos.created_at));
  const alvo = bancos[indice];
  if (!alvo) return { ok: false, aviso: "Conta bancária não encontrada." };

  await db
    .update(contasEmpresasBancos)
    .set({ saldo_centavos: Math.round(saldo * 100), updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(contasEmpresasBancos.id, alvo.id), eq(contasEmpresasBancos.conta_id, contaId)));

  revalidatePath("/financeiro");
  return { ok: true };
}

/** Vincula uma nova conta bancária (saldo manual) a uma empresa. */
export async function vincularContaAction(empresaId: string, banco: string, saldo: number): Promise<RespostaFin> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "financeiro:editar")) {
    return { ok: false, aviso: "Você não pode vincular contas." };
  }
  const nomeBanco = typeof banco === "string" ? banco.trim() : "";
  if (!nomeBanco || !saldoValido(saldo)) return { ok: false, aviso: "Informe banco e saldo válido." };

  const contaId = await contaAtualId();
  if (!contaId || !(await empresaDoTenant(empresaId, contaId))) {
    return { ok: false, aviso: "Empresa não encontrada." };
  }

  await db.insert(contasEmpresasBancos).values({
    conta_id: contaId,
    empresa_id: empresaId,
    banco: nomeBanco,
    detalhe: DETALHE_SALDO_MANUAL,
    saldo_centavos: Math.round(saldo * 100),
    modified_by: SISTEMA,
  });

  revalidatePath("/financeiro");
  return { ok: true };
}

const novoLancamentoSchema = z.object({
  descricao: z.string(),
  categoria: z.enum(["Fornecedores", "Fixas", "Marketing", "Clientes", "Outros"]),
  tipo: z.enum(["pagar", "receber"]),
  loja: z.string(),
  valor: z.number(),
  vencimento: z.string(),
  lembrete: z.string(),
  recorrente: z.boolean(),
});

export interface RespostaLancamento {
  ok: boolean;
  conta?: Conta;
  aviso?: string;
}

/** Registra um lançamento (conta a pagar/receber), persistido. */
export async function criarLancamentoAction(dados: NovoLancamento): Promise<RespostaLancamento> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "financeiro:criar")) {
    return { ok: false, aviso: "Você não pode registrar lançamentos." };
  }
  const parsed = novoLancamentoSchema.safeParse(dados);
  if (!parsed.success) return { ok: false, aviso: "Dados inválidos." };
  const d = parsed.data;
  if (!d.descricao.trim()) return { ok: false, aviso: "Descreva o lançamento." };
  if (!(d.valor > 0) || !saldoValido(d.valor)) return { ok: false, aviso: "Valor inválido." };
  if (!d.loja.trim()) return { ok: false, aviso: "Escolha a loja." };

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  // A loja PRECISA ser uma empresa real do tenant (integridade — o mesmo padrão
  // das actions de saldo). Sem isto, um payload forjado gravaria loja órfã.
  if (!(await lojaValidaDoTenant(d.loja, contaId))) {
    return { ok: false, aviso: "Escolha uma loja válida." };
  }

  // Deriva os campos (descrição/recorrência/vencimento/lembrete) via a MESMA regra do mock.
  const c = criarConta(d);
  const [nova] = await db
    .insert(contasLancamentos)
    .values({
      conta_id: contaId,
      descricao: c.descricao,
      categoria: c.categoria,
      tipo: c.tipo,
      valor_centavos: Math.round(c.valor * 100),
      vencimento: c.vencimento,
      lembrete: c.lembrete,
      atrasado: c.atrasado,
      loja: c.loja,
      modified_by: SISTEMA,
    })
    .returning({ id: contasLancamentos.id });

  revalidatePath("/financeiro");
  return { ok: true, conta: { ...c, id: nova!.id } };
}

/** Marca uma conta como paga/recebida (ou volta a pendente), persistido. */
export async function marcarPagoAction(contaLancamentoId: string, pago: boolean): Promise<RespostaFin> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "financeiro:editar")) {
    return { ok: false, aviso: "Você não pode alterar o pagamento." };
  }
  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const r = await db
    .update(contasLancamentos)
    .set({ pago, updated_at: new Date(), modified_by: SISTEMA })
    .where(
      and(
        eq(contasLancamentos.id, contaLancamentoId),
        eq(contasLancamentos.conta_id, contaId),
        eq(contasLancamentos.is_deleted, false),
      ),
    )
    .returning({ id: contasLancamentos.id });

  if (r.length === 0) return { ok: false, aviso: "Lançamento não encontrado." };
  revalidatePath("/financeiro");
  return { ok: true };
}

const emitirSchema = z.array(z.string().min(1)).min(1).max(200);

export interface RespostaEmissao {
  ok: boolean;
  emitidas?: number;
  aviso?: string;
}

/**
 * Emite as notas pendentes (Aguardando → Emitida), persistido. A chamada externa
 * ao Bling é stub (integração adiada); aqui grava a virada de status. Só vira as
 * que estão MESMO Aguardando (nunca reemite Emitida/Cancelada) e só do tenant.
 */
export async function emitirNotasAction(numeros: readonly string[]): Promise<RespostaEmissao> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "financeiro:editar")) {
    return { ok: false, aviso: "Você não pode emitir notas fiscais." };
  }
  const parsed = emitirSchema.safeParse(numeros);
  if (!parsed.success) return { ok: false, aviso: "Nenhuma nota para emitir." };

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const r = await db
    .update(contasNotas)
    .set({ status: "Emitida", updated_at: new Date(), modified_by: SISTEMA })
    .where(
      and(
        eq(contasNotas.conta_id, contaId),
        eq(contasNotas.is_deleted, false),
        eq(contasNotas.status, "Aguardando"),
        inArray(contasNotas.numero, parsed.data),
      ),
    )
    .returning({ id: contasNotas.id });

  revalidatePath("/financeiro");
  return { ok: true, emitidas: r.length };
}
