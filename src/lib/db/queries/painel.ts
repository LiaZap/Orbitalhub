import "server-only";

import { and, count, eq, isNull, ne } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasConversas } from "@/lib/db/schema/conversas";
import { contasCriativos } from "@/lib/db/schema/criativos";

/**
 * Números REAIS do Painel que têm fonte limpa no DB (o resto — faturamento,
 * leads, investimento e as séries históricas — segue ilustrativo: não há
 * time-series diário armazenado). Multi-tenant: tudo filtra `conta_id`.
 */
export interface ResumoPainel {
  conversasAbertas: number;
  conversasSemAtendente: number;
  criativosAguardando: number;
}

export async function resumoPainel(contaId: string): Promise<ResumoPainel> {
  const base = and(eq(contasConversas.conta_id, contaId), eq(contasConversas.is_deleted, false));

  const [abertas, semAtendente, criativos] = await Promise.all([
    db.select({ n: count() }).from(contasConversas).where(and(base, ne(contasConversas.status, "resolvida"))),
    db
      .select({ n: count() })
      .from(contasConversas)
      .where(and(base, ne(contasConversas.status, "resolvida"), isNull(contasConversas.atribuida_a))),
    db
      .select({ n: count() })
      .from(contasCriativos)
      .where(
        and(
          eq(contasCriativos.conta_id, contaId),
          eq(contasCriativos.is_deleted, false),
          eq(contasCriativos.coluna, "aguardando"),
        ),
      ),
  ]);

  return {
    conversasAbertas: abertas[0]?.n ?? 0,
    conversasSemAtendente: semAtendente[0]?.n ?? 0,
    criativosAguardando: criativos[0]?.n ?? 0,
  };
}
