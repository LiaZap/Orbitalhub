/**
 * `contas_conversas` — uma conversa de atendimento (WhatsApp/Instagram/Facebook).
 * Multi-canal: `canal` diz de qual plataforma o contato veio. Multi-tenant:
 * `conta_id` isola por cliente e TODA query filtra por ele.
 */
import { pgTable, uuid, text, timestamp, boolean, index } from "drizzle-orm/pg-core";

import { contas } from "./contas";

/** Canais suportados pelo inbox unificado. */
export const CANAIS_CONVERSA = ["whatsapp", "instagram", "facebook"] as const;
export type CanalConversa = (typeof CANAIS_CONVERSA)[number];

export const STATUS_CONVERSA = ["aberta", "aguardando", "resolvida"] as const;
export type StatusConversaDb = (typeof STATUS_CONVERSA)[number];

export const contasConversas = pgTable(
  "contas_conversas",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // --- multi-tenant ---
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    // --- dominio ---
    canal: text("canal").notNull(), // CanalConversa
    contato_nome: text("contato_nome").notNull(),
    /** Telefone (WhatsApp) ou handle (Instagram/Facebook). */
    contato_identificador: text("contato_identificador").notNull(),
    etiqueta: text("etiqueta"),
    status: text("status").notNull().default("aberta"), // StatusConversaDb
    /** Atendente responsavel (FK para contas_usuarios entra depois). */
    atribuida_a: uuid("atribuida_a"),
    nao_lidas: text("nao_lidas").notNull().default("0"),
    /** Anotacao livre da ficha do contato (painel do contato). */
    anotacao: text("anotacao"),
    /** Compromisso vinculado ("titulo · quando") — espelha o mock por ora. */
    compromisso: text("compromisso"),

    // --- auditoria OBRIGATORIA (5 colunas) ---
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("contas_conversas_conta_idx").on(t.conta_id),
    index("contas_conversas_conta_status_idx").on(t.conta_id, t.status),
  ],
);

export type Conversa = typeof contasConversas.$inferSelect;
export type NovaConversa = typeof contasConversas.$inferInsert;
