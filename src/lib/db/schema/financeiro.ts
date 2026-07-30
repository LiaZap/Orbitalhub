/**
 * `contas_empresas` + `contas_empresas_bancos` — Financeiro · empresas/lojas
 * (multi-CNPJ) e suas contas bancárias (saldo manual, estilo planilha).
 * Multi-tenant (`conta_id` em toda query). Faturamento por loja segue derivado do
 * Painel (relatório). Contas a pagar/receber, folha e notas entram em fatias próprias.
 */
import { pgTable, uuid, text, integer, timestamp, boolean, index } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const contasEmpresas = pgTable(
  "contas_empresas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    nome: text("nome").notNull(),
    apelido: text("apelido").notNull(),
    /** Chave estável da loja para os mapas de agregado (faturamento/custos/contas/
     *  folha do relatório): "l1"/"l2" nas lojas semeadas; nulo → usa o próprio id. */
    chave: text("chave"),
    tipo: text("tipo").notNull().default(""),
    razao: text("razao").notNull().default(""),
    cnpj: text("cnpj").notNull().default(""),
    ie: text("ie").notNull().default(""),
    regime: text("regime").notNull(), // Regime
    /** Token de cor do avatar (nunca hex). */
    cor: text("cor").notNull().default("var(--primario)"),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [index("empresas_conta_idx").on(t.conta_id)],
);

export const contasEmpresasBancos = pgTable(
  "contas_empresas_bancos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),
    empresa_id: uuid("empresa_id")
      .notNull()
      .references(() => contasEmpresas.id, { onDelete: "restrict" }),

    banco: text("banco").notNull(),
    detalhe: text("detalhe").notNull().default(""),
    /** Saldo em CENTAVOS (informado manualmente — sem Open Finance no MVP). */
    saldo_centavos: integer("saldo_centavos").notNull().default(0),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("empresas_bancos_empresa_idx").on(t.empresa_id),
    index("empresas_bancos_conta_idx").on(t.conta_id),
  ],
);

export type EmpresaDb = typeof contasEmpresas.$inferSelect;
export type EmpresaBancoDb = typeof contasEmpresasBancos.$inferSelect;
