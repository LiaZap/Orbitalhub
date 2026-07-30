"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import { contasCriativos } from "@/lib/db/schema/criativos";
import { contaAtualId } from "@/lib/auth/sessao";
import type { Criativo } from "@/lib/mocks/criativos";

const SISTEMA = "00000000-0000-0000-0000-000000000000";
const COLUNAS: readonly string[] = ["producao", "aguardando", "aprovado", "publicado"];

export interface RespCriativo {
  ok: boolean;
  aviso?: string;
}

/* ------------------------------ Portal (cliente) ------------------------------ */

/**
 * Move um criativo no board do CLIENTE. RBAC (docs/rbac.md — SÓ O DONO APROVA):
 * mover para "aprovado" exige criativos:aprovar; mover para "publicado" exige
 * que a peça já esteja "aprovado". Defesa em profundidade além da guarda do Kanban.
 */
export async function moverCriativoAction(chave: string, coluna: string): Promise<RespCriativo> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "criativos:editar")) {
    return { ok: false, aviso: "Você não pode mover criativos." };
  }
  if (typeof chave !== "string" || !chave.trim() || !COLUNAS.includes(coluna)) {
    return { ok: false, aviso: "Dados inválidos." };
  }
  if (coluna === "aprovado" && !temPermissao(sessao, "criativos:aprovar")) {
    return { ok: false, aviso: "Só o dono aprova criativos." };
  }

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const [atual] = await db
    .select({ coluna: contasCriativos.coluna })
    .from(contasCriativos)
    .where(and(eq(contasCriativos.conta_id, contaId), eq(contasCriativos.chave, chave), eq(contasCriativos.is_deleted, false)))
    .limit(1);
  if (!atual) return { ok: false, aviso: "Criativo não encontrado." };
  if (coluna === "publicado" && atual.coluna !== "aprovado") {
    return { ok: false, aviso: "A peça precisa ser aprovada antes de publicar." };
  }

  await db
    .update(contasCriativos)
    .set({ coluna, updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(contasCriativos.conta_id, contaId), eq(contasCriativos.chave, chave), eq(contasCriativos.is_deleted, false)));
  revalidatePath("/criativos");
  return { ok: true };
}

/** Aprova um criativo (→ "aprovado"). RBAC: criativos:aprovar (só o Dono). */
export async function aprovarCriativoAction(chave: string): Promise<RespCriativo> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "criativos:aprovar")) {
    return { ok: false, aviso: "Só o dono aprova criativos." };
  }
  if (typeof chave !== "string" || !chave.trim()) return { ok: false, aviso: "Criativo inválido." };

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const r = await db
    .update(contasCriativos)
    .set({ coluna: "aprovado", updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(contasCriativos.conta_id, contaId), eq(contasCriativos.chave, chave), eq(contasCriativos.is_deleted, false)))
    .returning({ chave: contasCriativos.chave });
  if (r.length === 0) return { ok: false, aviso: "Criativo não encontrado." };
  revalidatePath("/criativos");
  return { ok: true };
}

/* ----------------------------- Central (agência) ----------------------------- */

/** Central Orbital é orbital-only; getSessao é demo (dono) → role-RBAC adiado. */
async function exigirSessao() {
  return (await getSessao()) ? SISTEMA : null;
}

/**
 * Move um criativo no board da AGÊNCIA. A agência PRODUZ (producao↔aguardando),
 * mas NÃO aprova no lugar do cliente: "aprovado" é exclusivo do Dono (na tela
 * dele) e "publicado" exige a peça já aprovada. Como portal e Central gravam a
 * MESMA linha, sem esta trava a agência forjaria a aprovação do cliente.
 */
export async function moverCriativoCentralAction(chave: string, coluna: string): Promise<RespCriativo> {
  if (!(await exigirSessao())) return { ok: false, aviso: "Sessão inválida." };
  if (typeof chave !== "string" || !chave.trim() || !COLUNAS.includes(coluna)) {
    return { ok: false, aviso: "Dados inválidos." };
  }
  if (coluna === "aprovado") {
    return { ok: false, aviso: "A aprovação é do cliente, na tela dele." };
  }
  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  if (coluna === "publicado") {
    const [atual] = await db
      .select({ coluna: contasCriativos.coluna })
      .from(contasCriativos)
      .where(and(eq(contasCriativos.conta_id, contaId), eq(contasCriativos.chave, chave), eq(contasCriativos.is_deleted, false)))
      .limit(1);
    if (!atual) return { ok: false, aviso: "Criativo não encontrado." };
    if (atual.coluna !== "aprovado") {
      return { ok: false, aviso: "A peça precisa ser aprovada antes de publicar." };
    }
  }

  const r = await db
    .update(contasCriativos)
    .set({ coluna, updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(contasCriativos.conta_id, contaId), eq(contasCriativos.chave, chave), eq(contasCriativos.is_deleted, false)))
    .returning({ chave: contasCriativos.chave });
  if (r.length === 0) return { ok: false, aviso: "Criativo não encontrado." };
  revalidatePath("/central/criativos");
  revalidatePath("/criativos");
  return { ok: true };
}

const enviarSchema = z.object({
  titulo: z.string(),
  tipo: z.enum(["Imagem", "Vídeo", "Carrossel", "Story"]),
  prazo: z.string(),
  campanha: z.string(),
  legenda: z.string(),
});

export interface RespEnviar {
  ok: boolean;
  criativo?: Criativo;
  aviso?: string;
}

/** A agência envia uma peça → nasce em "Aguardando aprovação" na conta do cliente. */
export async function enviarCriativoAction(dados: unknown): Promise<RespEnviar> {
  const sessao = await getSessao();
  if (!sessao) return { ok: false, aviso: "Sessão inválida." };
  const parsed = enviarSchema.safeParse(dados);
  if (!parsed.success) return { ok: false, aviso: "Dados inválidos." };
  const d = parsed.data;
  if (!d.titulo.trim()) return { ok: false, aviso: "Informe o título da peça." };

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const chave = crypto.randomUUID();
  await db.insert(contasCriativos).values({
    conta_id: contaId,
    chave,
    coluna: "aguardando",
    titulo: d.titulo.trim(),
    tipo: d.tipo,
    prazo: d.prazo,
    campanha: d.campanha,
    autor: sessao.usuario.nome,
    autor_iniciais: sessao.usuario.iniciais,
    legenda: d.legenda,
    modified_by: SISTEMA,
  });
  revalidatePath("/central/criativos");
  revalidatePath("/criativos");

  const criativo: Criativo = {
    id: chave,
    coluna: "aguardando",
    titulo: d.titulo.trim(),
    tipo: d.tipo,
    prazo: d.prazo,
    campanha: d.campanha,
    autor: sessao.usuario.nome,
    autorIniciais: sessao.usuario.iniciais,
    legenda: d.legenda,
  };
  return { ok: true, criativo };
}
