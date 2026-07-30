import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasVendedores } from "@/lib/db/schema/equipe";
import type { Vendedor, VendedorId } from "@/lib/mocks/equipe";

/** "3,5,4,6,7,6,8" → [3,5,4,6,7,6,8]. Vazio → [0] (sparkline não quebra). */
function parseTendencia(csv: string): number[] {
  const nums = csv
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
  return nums.length ? nums : [0];
}

/**
 * Vendedores do tenant (fonte única das vendas atribuídas). Multi-tenant +
 * soft-delete, ordem de cadastro (created_at asc). Vendas/meta de centavos → reais.
 */
export async function listarVendedores(contaId: string): Promise<Vendedor[]> {
  const linhas = await db
    .select()
    .from(contasVendedores)
    .where(and(eq(contasVendedores.conta_id, contaId), eq(contasVendedores.is_deleted, false)))
    .orderBy(asc(contasVendedores.created_at));

  return linhas.map((v) => ({
    id: v.chave as VendedorId,
    nome: v.nome,
    iniciais: v.iniciais,
    cor: v.cor,
    funcao: v.funcao,
    desde: v.desde,
    conversas: v.conversas,
    primeiraRespostaSegundos: v.primeira_resposta_seg,
    conversoes: v.conversoes,
    vendas: v.vendas_centavos / 100,
    meta: v.meta_centavos / 100,
    tendencia: parseTendencia(v.tendencia),
  }));
}
