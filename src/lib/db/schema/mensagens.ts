/**
 * `contas_conversas_mensagens` — as mensagens de uma conversa.
 * `provedor_msg_id` guarda o id da mensagem no provedor (WhatsApp/Uazapi/Meta)
 * para DEDUPE: o webhook pode reentregar o mesmo evento.
 */
import { pgTable, uuid, text, timestamp, boolean, index, unique } from "drizzle-orm/pg-core";

import { contas } from "./contas";
import { contasConversas } from "./conversas";

/** recebida = do contato · enviada = da loja · nota = interna (so a equipe ve). */
export const AUTORES_MENSAGEM = ["recebida", "enviada", "nota"] as const;
export type AutorMensagemDb = (typeof AUTORES_MENSAGEM)[number];

export const contasConversasMensagens = pgTable(
  "contas_conversas_mensagens",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // --- multi-tenant (redundante de proposito: filtro por conta em TODA tabela) ---
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),
    conversa_id: uuid("conversa_id")
      .notNull()
      .references(() => contasConversas.id, { onDelete: "restrict" }),

    // --- dominio ---
    autor: text("autor").notNull(), // AutorMensagemDb
    texto: text("texto").notNull(),
    /** Id da mensagem no provedor — dedupe de reentrega do webhook. */
    provedor_msg_id: text("provedor_msg_id"),

    // --- auditoria OBRIGATORIA (5 colunas) ---
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("mensagens_conversa_idx").on(t.conversa_id),
    index("mensagens_conta_idx").on(t.conta_id),
    // Mesma mensagem do provedor nunca entra duas vezes na mesma conta.
    unique("mensagens_provedor_uq").on(t.conta_id, t.provedor_msg_id),
  ],
);

export type Mensagem = typeof contasConversasMensagens.$inferSelect;
export type NovaMensagem = typeof contasConversasMensagens.$inferInsert;
