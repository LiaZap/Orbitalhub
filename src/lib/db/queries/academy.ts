import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasTrilhasProgresso } from "@/lib/db/schema/academy";
import { trilhasDaConta, type Trilha } from "@/lib/mocks/academy";

/**
 * Trilhas da Academy = catálogo template white-label (`trilhasDaConta`, com o
 * nome da conta interpolado) + o progresso PERSISTIDO do tenant sobreposto.
 * Multi-tenant + soft-delete. Trilha sem progresso no DB cai no valor do catálogo.
 * Concluída (progresso ≥ 100) → todas as aulas marcadas + data do certificado.
 */
export async function listarTrilhas(contaId: string, contaNome: string): Promise<Trilha[]> {
  const catalogo = trilhasDaConta(contaNome);
  const progresso = await db
    .select()
    .from(contasTrilhasProgresso)
    .where(and(eq(contasTrilhasProgresso.conta_id, contaId), eq(contasTrilhasProgresso.is_deleted, false)));

  const porTrilha = new Map(progresso.map((p) => [p.trilha, p]));

  return catalogo.map((t) => {
    const p = porTrilha.get(t.id);
    if (!p) return t; // sem progresso persistido → catálogo (fallback)

    const concluida = p.progresso >= 100;
    return {
      ...t,
      progresso: p.progresso,
      concluidaEm: p.concluida_em ?? undefined,
      // Concluída: todas as aulas viram "concluida"; senão, os estados do catálogo.
      aulas: concluida ? t.aulas.map((a) => ({ ...a, estado: "concluida" as const })) : t.aulas,
    };
  });
}
