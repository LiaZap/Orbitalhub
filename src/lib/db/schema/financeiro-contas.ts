/**
 * `contas_lancamentos` — Financeiro · contas a pagar/receber. Multi-tenant.
 * `loja` guarda a CHAVE da loja (l1/l2 ou id da empresa nova) — casa com o filtro
 * multi-loja. `vencimento` é rótulo de exibição ("vence 15/07"); `pago` é o status
 * do checkbox (separado do vencimento).
 */
import { pgTable, uuid, text, integer, boolean, timestamp, index } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const contasLancamentos = pgTable(
  "contas_lancamentos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    descricao: text("descricao").notNull(),
    categoria: text("categoria").notNull(), // CategoriaLancamento
    tipo: text("tipo").notNull(), // pagar | receber
    valor_centavos: integer("valor_centavos").notNull().default(0),
    /** Rótulo humano ("vence 15/07" / "venceu 10/07" / "sem vencimento"). */
    vencimento: text("vencimento").notNull().default(""),
    lembrete: text("lembrete").notNull().default(""),
    atrasado: boolean("atrasado").notNull().default(false),
    /** Chave da loja (l1/l2 ou id da empresa cadastrada agora). */
    loja: text("loja").notNull(),
    /** Pago/recebido (checkbox). */
    pago: boolean("pago").notNull().default(false),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [index("lancamentos_conta_idx").on(t.conta_id)],
);

export type LancamentoDb = typeof contasLancamentos.$inferSelect;
