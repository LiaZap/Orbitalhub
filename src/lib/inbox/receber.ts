import "server-only";

import { and, eq, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasConversas, type CanalConversa } from "@/lib/db/schema/conversas";
import { contasConversasMensagens } from "@/lib/db/schema/mensagens";
import { publicarInbox } from "@/lib/realtime/bus";

/** Autor das escritas do sistema (webhooks) até o login real trazer o user id. */
const SISTEMA = "00000000-0000-0000-0000-000000000000";

export interface MensagemEntrante {
  canal: CanalConversa;
  /** Telefone (WhatsApp) ou PSID/IGSID (Meta). */
  identificador: string;
  nome: string;
  /**
   * Resolve o nome REAL só quando a conversa é NOVA (ex.: lookup na Graph API do
   * Meta). Evita chamada externa a cada mensagem de contato já conhecido. Sem
   * resolver, usa `nome`.
   */
  resolverNome?: () => Promise<string>;
  texto: string;
  /** Id da mensagem no provedor — dedupe de reentrega. */
  provedorMsgId: string | null;
}

/**
 * Registra uma mensagem RECEBIDA no inbox — a mesma rotina para todos os canais
 * (WhatsApp/Instagram/Facebook). Multi-tenant, dedupe e realtime num só lugar:
 *   1. upsert da conversa por (conta, canal, contato)
 *   2. insere a mensagem (dedupe pela unique conta_id + provedor_msg_id)
 *   3. sobe a conversa na lista
 *   4. publica no bus SÓ se não era duplicata
 */
export async function registrarMensagemRecebida(
  contaId: string,
  e: MensagemEntrante,
): Promise<{ conversaId: string; nova: boolean }> {
  const [existente] = await db
    .select({ id: contasConversas.id })
    .from(contasConversas)
    .where(
      and(
        eq(contasConversas.conta_id, contaId),
        eq(contasConversas.canal, e.canal),
        eq(contasConversas.contato_identificador, e.identificador),
        eq(contasConversas.is_deleted, false),
      ),
    )
    .limit(1);

  let conversaId = existente?.id;
  const novaConversa = !conversaId;
  // Nome exibido: no contato NOVO, resolve o real (lookup); no já conhecido, a
  // conversa mantém o nome que já tem — não re-resolvemos nem chamamos API à toa.
  let nomeExibicao = e.nome;
  if (!conversaId) {
    if (e.resolverNome) nomeExibicao = await e.resolverNome();
    const [nova] = await db
      .insert(contasConversas)
      .values({
        conta_id: contaId,
        canal: e.canal,
        contato_nome: nomeExibicao,
        contato_identificador: e.identificador,
        etiqueta: "Lead novo",
        modified_by: SISTEMA,
      })
      .returning({ id: contasConversas.id });
    conversaId = nova!.id;
  }

  const inserida = await db
    .insert(contasConversasMensagens)
    .values({
      conta_id: contaId,
      conversa_id: conversaId,
      autor: "recebida",
      texto: e.texto,
      provedor_msg_id: e.provedorMsgId,
      modified_by: SISTEMA,
    })
    .onConflictDoNothing()
    .returning({ id: contasConversasMensagens.id });

  // Só quando ENTROU mensagem nova (não numa reentrega já deduplicada): sobe a
  // conversa na lista, conta +1 não lida e avisa em tempo real. Reentrega não
  // reordena nem re-conta. `nao_lidas` é text no schema — incremento atômico com
  // cast. Conversa nova nasce em "0" e este passo a leva a "1" (a 1ª recebida).
  if (inserida.length > 0) {
    await db
      .update(contasConversas)
      .set({
        updated_at: new Date(),
        nao_lidas: sql`(${contasConversas.nao_lidas}::int + 1)::text`,
        modified_by: SISTEMA,
      })
      .where(eq(contasConversas.id, conversaId));

    publicarInbox({
      tipo: "mensagem",
      contaId,
      conversaId,
      canal: e.canal,
      contatoNome: nomeExibicao,
      contatoIdentificador: e.identificador,
      etiqueta: novaConversa ? "Lead novo" : null,
      autor: "recebida",
      texto: e.texto,
      criadoEm: new Date().toISOString(),
    });
  }

  return { conversaId, nova: inserida.length > 0 };
}
