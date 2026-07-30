import "server-only";

import { and, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasNotas } from "@/lib/db/schema/financeiro-notas";
import type { CanalVenda, NotaFiscal, StatusNota } from "@/lib/mocks/financeiro";

/**
 * Notas fiscais do tenant. Multi-tenant + soft-delete. Mais recentes primeiro
 * (created_at desc) — a lista mostra as últimas emitidas/aguardando no topo.
 */
export async function listarNotas(contaId: string): Promise<NotaFiscal[]> {
  const linhas = await db
    .select()
    .from(contasNotas)
    .where(and(eq(contasNotas.conta_id, contaId), eq(contasNotas.is_deleted, false)))
    .orderBy(desc(contasNotas.created_at));

  return linhas.map((n) => ({
    numero: n.numero,
    pedido: n.pedido,
    cliente: n.cliente,
    canal: n.canal as CanalVenda,
    valor: n.valor_centavos / 100,
    status: n.status as StatusNota,
  }));
}
