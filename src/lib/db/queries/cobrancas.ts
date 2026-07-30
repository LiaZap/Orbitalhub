import "server-only";

import { and, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasCobrancas } from "@/lib/db/schema/cobrancas";
import type {
  Cobranca,
  FormaPagamento,
  StatusCobranca,
  TipoCobranca,
} from "@/lib/mocks/cobrancas";

/** "2026-07-20" → "20/07/2026" (a UI usa dd/mm/aaaa). */
function paraBr(iso: string): string {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

/**
 * Leitura das cobranças do BANCO. Multi-tenant: filtra `conta_id` + `is_deleted`.
 * Mais recentes primeiro (novas nascem no topo, como o mock).
 */
export async function listarCobrancas(contaId: string): Promise<Cobranca[]> {
  const linhas = await db
    .select()
    .from(contasCobrancas)
    .where(and(eq(contasCobrancas.conta_id, contaId), eq(contasCobrancas.is_deleted, false)))
    .orderBy(desc(contasCobrancas.created_at), desc(contasCobrancas.numero));

  return linhas.map((l) => ({
    numero: l.numero,
    cliente: l.cliente,
    descricao: l.descricao,
    tipo: l.tipo as TipoCobranca,
    forma: l.forma as FormaPagamento,
    valor: l.valor_centavos / 100,
    vencimento: paraBr(l.vencimento),
    status: l.status as StatusCobranca,
  }));
}
