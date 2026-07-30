import "server-only";

import { and, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasTema } from "@/lib/db/schema/tema";
import { ACENTO_PADRAO, SIDEBAR_PADRAO } from "@/lib/tema/paletas";

export interface TemaConta {
  /** Efetivo (aplicado): override do Dono ?? padrão da agência. */
  acento: string;
  sidebar: string;
  /**
   * Camada-base da agência = default da conta e alvo do "voltar ao padrão".
   * Sem editor no portal (o portal é do Dono); um editor viria da Central.
   */
  acentoAgencia: string;
  sidebarAgencia: string;
  /** Override do Dono (por campo); null = segue a base da agência. */
  acentoDono: string | null;
  sidebarDono: string | null;
  /** Logo da empresa (data URI base64); null = usa o monograma. */
  logo: string | null;
}

/** Tema white-label do tenant. Efetivo = camada do Dono sobre a da agência. */
export async function lerTema(contaId: string): Promise<TemaConta> {
  const [t] = await db
    .select()
    .from(contasTema)
    .where(and(eq(contasTema.conta_id, contaId), eq(contasTema.is_deleted, false)))
    .limit(1);

  const acentoAgencia = t?.acento_agencia ?? ACENTO_PADRAO;
  const sidebarAgencia = t?.sidebar_agencia ?? SIDEBAR_PADRAO;
  const acentoDono = t?.acento_dono ?? null;
  const sidebarDono = t?.sidebar_dono ?? null;

  return {
    acento: acentoDono ?? acentoAgencia,
    sidebar: sidebarDono ?? sidebarAgencia,
    acentoAgencia,
    sidebarAgencia,
    acentoDono,
    sidebarDono,
    logo: t?.logo ?? null,
  };
}
