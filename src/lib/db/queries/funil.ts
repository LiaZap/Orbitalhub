import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasFunil } from "@/lib/db/schema/funil";
import type { EtapaIndice, Oportunidade, Origem } from "@/lib/mocks/funil";

/**
 * Leitura do funil a partir do BANCO. Multi-tenant: filtra `conta_id` +
 * `is_deleted = false`. `etapa` é índice — o NOME vem do preset de nicho na UI.
 */
export async function listarOportunidades(contaId: string): Promise<Oportunidade[]> {
  const linhas = await db
    .select()
    .from(contasFunil)
    .where(and(eq(contasFunil.conta_id, contaId), eq(contasFunil.is_deleted, false)))
    .orderBy(asc(contasFunil.created_at));

  return linhas.map((l) => ({
    id: l.id,
    contaId: l.conta_id,
    nome: l.nome,
    etapa: l.etapa as EtapaIndice,
    valor: l.valor,
    origem: l.origem as Origem,
    responsavel: l.responsavel,
    diasNaEtapa: l.dias_na_etapa,
    detalhe: l.detalhe ?? undefined,
    indiceDetalhe: l.indice_detalhe,
  }));
}
