import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasAgenda, type CompromissoDb } from "@/lib/db/schema/agenda";
import { HOJE_DIA_DO_MES, type Compromisso, type TipoCompromisso } from "@/lib/mocks/agenda";

/**
 * Leitura da Agenda a partir do BANCO. Multi-tenant: filtra `conta_id` +
 * `is_deleted = false`. O recorte por PESSOA (RBAC) continua no cliente — o
 * papel muda em runtime pelo "VER COMO" (ver agenda/page.tsx).
 *
 * `inicia_em` é wall-clock ("YYYY-MM-DD HH:MM:SS"); mapeamos de volta para o
 * shape da UI: `dia` = índice na semana exibida (13→0 … 19→6), `inicio` decimal.
 */
function mapear(l: CompromissoDb): Compromisso {
  const [data, tempo] = l.inicia_em.split(" ");
  const dia = Number(data!.slice(8, 10)) - HOJE_DIA_DO_MES;
  const [hh, mm] = tempo!.split(":");
  return {
    id: l.id,
    dia,
    inicio: Number(hh) + Number(mm) / 60,
    duracao: l.duracao_min / 60,
    titulo: l.titulo,
    tipo: l.tipo as TipoCompromisso,
    pessoa: l.pessoa,
    lembrete: l.lembrete,
    local: l.local ?? undefined,
  };
}

export async function listarCompromissos(contaId: string): Promise<Compromisso[]> {
  const linhas = await db
    .select()
    .from(contasAgenda)
    .where(and(eq(contasAgenda.conta_id, contaId), eq(contasAgenda.is_deleted, false)))
    .orderBy(asc(contasAgenda.inicia_em));

  return linhas.map(mapear);
}
