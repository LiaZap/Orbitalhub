"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import { contasProdutos } from "@/lib/db/schema/vendas";
import { contaAtualId } from "@/lib/auth/sessao";
import { SYNC_OK, type StatusSync } from "@/lib/mocks/vendas";

/** Autor das escritas até o login real trazer o user id. */
const SISTEMA = "00000000-0000-0000-0000-000000000000";

export interface RespostaSync {
  ok: boolean;
  sync?: StatusSync;
  aviso?: string;
}

/**
 * Sincroniza o estoque de um produto com o Bling (persistido). Sincronizar
 * ESCREVE (mexe no estoque) → exige `vendas:editar`, não basta `vendas:ver`.
 * Guardas: sessão + permissão + tenant antes da query.
 */
export async function sincronizarProdutoAction(sku: string): Promise<RespostaSync> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "vendas:editar")) {
    return { ok: false, aviso: "Você não pode sincronizar produtos." };
  }

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const r = await db
    .update(contasProdutos)
    .set({ sync: SYNC_OK, updated_at: new Date(), modified_by: SISTEMA })
    .where(
      and(
        eq(contasProdutos.sku, sku),
        eq(contasProdutos.conta_id, contaId), // guarda multi-tenant
        eq(contasProdutos.is_deleted, false),
      ),
    )
    .returning({ id: contasProdutos.id });

  if (r.length === 0) return { ok: false, aviso: "Produto não encontrado." };

  revalidatePath("/vendas");
  return { ok: true, sync: SYNC_OK };
}
