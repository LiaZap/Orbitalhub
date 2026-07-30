/**
 * `contas_notas` — Financeiro · Notas fiscais (NF-e). Multi-tenant (`conta_id`).
 * `numero` é único por conta. `valor_centavos` em CENTAVOS. `status` = StatusNota
 * (Emitida | Aguardando | Cancelada). A EMISSÃO real (Bling) segue stub externo;
 * o que persiste aqui é o documento e a virada de status Aguardando → Emitida.
 */
import { pgTable, uuid, text, integer, boolean, timestamp, index, unique } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const STATUS_NOTA = ["Emitida", "Aguardando", "Cancelada"] as const;
export type StatusNotaDb = (typeof STATUS_NOTA)[number];

export const contasNotas = pgTable(
  "contas_notas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    numero: text("numero").notNull(), // NF 2.184
    pedido: text("pedido").notNull().default(""), // #4321
    cliente: text("cliente").notNull(),
    canal: text("canal").notNull(), // CanalVenda
    valor_centavos: integer("valor_centavos").notNull().default(0),
    status: text("status").notNull().default("Aguardando"), // StatusNotaDb

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("notas_conta_idx").on(t.conta_id),
    unique("notas_numero_uq").on(t.conta_id, t.numero),
  ],
);

export type NotaDb = typeof contasNotas.$inferSelect;
