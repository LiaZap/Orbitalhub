/**
 * `contas_vendedores` — Equipe & Desempenho. Multi-tenant (`conta_id`).
 * FONTE ÚNICA das VENDAS ATRIBUÍDAS: a Folha & Comissões do Financeiro lê
 * `vendas_centavos`/`meta_centavos` daqui pela `chave` (docs/regras-negocio.md §4/§5).
 *
 * `chave` é o id estável do vendedor (maria/joao/ana) — casa com `vendedor_id` de
 * `contas_folha`. Vendas/meta em CENTAVOS. `tendencia` é a sparkline (7 pontos)
 * guardada como CSV ("3,5,4,6,7,6,8") — dado só de exibição.
 */
import { pgTable, uuid, text, integer, timestamp, boolean, index, unique } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const contasVendedores = pgTable(
  "contas_vendedores",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    /** Id estável do vendedor (maria/joao/ana) — casa com contas_folha.vendedor_id. */
    chave: text("chave").notNull(),
    nome: text("nome").notNull(),
    iniciais: text("iniciais").notNull(),
    /** Token de cor do avatar (nunca hex). */
    cor: text("cor").notNull().default("var(--primario)"),
    funcao: text("funcao").notNull().default("Vendedor"),
    /** Mês de entrada no time (ex.: "mar/2025"). */
    desde: text("desde").notNull().default(""),

    conversas: integer("conversas").notNull().default(0),
    /** Tempo médio até a 1ª resposta, em SEGUNDOS (menor = melhor). */
    primeira_resposta_seg: integer("primeira_resposta_seg").notNull().default(0),
    conversoes: integer("conversoes").notNull().default(0),
    /** Vendas atribuídas no mês, em CENTAVOS. Base da comissão da Folha. */
    vendas_centavos: integer("vendas_centavos").notNull().default(0),
    /** Meta do mês, em CENTAVOS. */
    meta_centavos: integer("meta_centavos").notNull().default(0),
    /** Sparkline dos últimos 7 dias, como CSV ("3,5,4,6,7,6,8"). */
    tendencia: text("tendencia").notNull().default(""),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("vendedores_conta_idx").on(t.conta_id),
    unique("vendedores_chave_uq").on(t.conta_id, t.chave),
  ],
);

export type VendedorDb = typeof contasVendedores.$inferSelect;
