/**
 * `contas_folha` — Financeiro · Folha & Comissões. Guarda o CONTRATO de trabalho
 * (o que só o Financeiro sabe): salário base e a loja de cada pessoa, mais o
 * display (nome/iniciais/cargo/cor). Multi-tenant (`conta_id` em toda query).
 *
 * COERÊNCIA SAGRADA: as VENDAS ATRIBUÍDAS (base da comissão) NÃO moram aqui —
 * vêm da Equipe (`src/lib/mocks/equipe.ts`), a fonte única, via `vendedor_id`.
 * `vendedor_id` nulo = não é vendedor (gestora) → sem comissão, sem meta.
 */
import { pgTable, uuid, text, integer, timestamp, boolean, index } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const contasFolha = pgTable(
  "contas_folha",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    nome: text("nome").notNull(),
    iniciais: text("iniciais").notNull(),
    cargo: text("cargo").notNull(),
    /** Token de cor do avatar (nunca hex). */
    cor: text("cor").notNull().default("var(--primario)"),
    /** Salário base em CENTAVOS. */
    salario_base_centavos: integer("salario_base_centavos").notNull().default(0),
    /** Chave da loja (l1/l2 ou id da empresa nova) — casa com o filtro multi-loja. */
    loja: text("loja").notNull(),
    /** Link para a Equipe (maria/joao/ana). Nulo = gestora (sem comissão/meta). */
    vendedor_id: text("vendedor_id"),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [index("folha_conta_idx").on(t.conta_id)],
);

export type FolhaDb = typeof contasFolha.$inferSelect;
