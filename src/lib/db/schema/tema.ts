/**
 * `contas_tema` — white-label por tenant: acento + fundo da sidebar. Multi-tenant.
 * Duas camadas: a agência define o PADRÃO da conta; o Dono pode SOBRESCREVER a
 * própria conta. Efetivo = `*_dono` ?? `*_agencia`. Guarda só a CHAVE da paleta
 * (validada por whitelist), nunca hex. Único por conta.
 */
import { pgTable, uuid, text, timestamp, boolean, unique } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const contasTema = pgTable(
  "contas_tema",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    /** Padrão definido pela agência. */
    acento_agencia: text("acento_agencia").notNull().default("azul"),
    sidebar_agencia: text("sidebar_agencia").notNull().default("superficie"),
    /** Override do Dono (nulo = segue o padrão da agência). */
    acento_dono: text("acento_dono"),
    sidebar_dono: text("sidebar_dono"),

    /** Logo da empresa (white-label): data URI base64. Nulo = usa o monograma. */
    logo: text("logo"),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [unique("contas_tema_conta_uq").on(t.conta_id)],
);

export type ContaTemaDb = typeof contasTema.$inferSelect;
