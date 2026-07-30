import "server-only";

import { and, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasCampanhas } from "@/lib/db/schema/anuncios";
import type { Campanha, StatusCampanha } from "@/lib/mocks/anuncios";

/** "3,4,5" → [3,4,5]. Vazio → [0] (sparkline não quebra). */
function parseTendencia(csv: string): number[] {
  const nums = csv
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n));
  return nums.length ? nums : [0];
}

/**
 * Campanhas do tenant. Multi-tenant + soft-delete. Maior investimento primeiro
 * (como o protótipo abre). `cpl` é DERIVADO (investimento÷leads); leads 0 → 0
 * (evita divisão por zero virar "R$ ∞" na coluna).
 */
export async function listarCampanhas(contaId: string): Promise<Campanha[]> {
  const linhas = await db
    .select()
    .from(contasCampanhas)
    .where(and(eq(contasCampanhas.conta_id, contaId), eq(contasCampanhas.is_deleted, false)))
    .orderBy(desc(contasCampanhas.investimento_centavos));

  return linhas.map((c) => {
    const investimento = c.investimento_centavos / 100;
    return {
      id: c.chave,
      nome: c.nome,
      status: c.status as StatusCampanha,
      investimento,
      leads: c.leads,
      cpl: c.leads > 0 ? investimento / c.leads : 0,
      tendencia: parseTendencia(c.tendencia),
    };
  });
}
