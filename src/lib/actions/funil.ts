"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import { contasFunil } from "@/lib/db/schema/funil";
import { contaAtualId } from "@/lib/auth/sessao";
import { ETAPA_FINAL, ORIGENS, type EtapaIndice, type Origem } from "@/lib/mocks/funil";

/** Autor das escritas até o login real trazer o user id. */
const SISTEMA = "00000000-0000-0000-0000-000000000000";

export interface RespostaFunil {
  ok: boolean;
  /** Id da oportunidade criada (para o otimista casar com o banco). */
  id?: string;
  aviso?: string;
}

function etapaValida(etapa: number): etapa is EtapaIndice {
  return Number.isInteger(etapa) && etapa >= 0 && etapa <= ETAPA_FINAL;
}

/**
 * Move uma oportunidade de etapa (drag do Kanban), PERSISTIDO. Zera o contador de
 * dias (o card acabou de entrar na etapa). Guardas: sessão + funil:editar + tenant.
 */
export async function moverOportunidade(id: string, etapa: number): Promise<RespostaFunil> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "funil:editar")) {
    return { ok: false, aviso: "Você não pode mover oportunidades." };
  }
  if (!etapaValida(etapa)) return { ok: false, aviso: "Etapa inválida." };

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const r = await db
    .update(contasFunil)
    .set({ etapa, dias_na_etapa: 0, updated_at: new Date(), modified_by: SISTEMA })
    .where(
      and(
        eq(contasFunil.id, id),
        eq(contasFunil.conta_id, contaId), // guarda multi-tenant
        eq(contasFunil.is_deleted, false),
      ),
    )
    .returning({ id: contasFunil.id });

  if (r.length === 0) return { ok: false, aviso: "Oportunidade não encontrada." };

  revalidatePath("/funil");
  return { ok: true };
}

/**
 * Cria uma oportunidade no funil, PERSISTIDO. Guardas: sessão + funil:criar +
 * tenant. Re-valida etapa/origem no boundary. O responsável é quem criou.
 */
export async function criarOportunidade(input: {
  nome: string;
  detalhe: string;
  valor: number;
  origem: Origem;
  etapa: EtapaIndice;
}): Promise<RespostaFunil> {
  const sessao = await getSessao();
  if (!sessao || !temPermissao(sessao, "funil:criar")) {
    return { ok: false, aviso: "Você não pode criar oportunidades." };
  }

  const nome = input.nome.trim();
  if (!nome) return { ok: false, aviso: "Informe o nome do contato." };
  if (!etapaValida(input.etapa)) return { ok: false, aviso: "Etapa inválida." };
  if (!ORIGENS.includes(input.origem)) return { ok: false, aviso: "Origem inválida." };

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const [nova] = await db
    .insert(contasFunil)
    .values({
      conta_id: contaId,
      nome,
      etapa: input.etapa,
      valor: Math.max(0, Math.round(input.valor)),
      origem: input.origem,
      responsavel: sessao.usuario.iniciais,
      dias_na_etapa: 0,
      detalhe: input.detalhe.trim() || null,
      indice_detalhe: 0,
      modified_by: SISTEMA,
    })
    .returning({ id: contasFunil.id });

  revalidatePath("/funil");
  return { ok: true, id: nova!.id };
}
