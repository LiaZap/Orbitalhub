/**
 * `contas_funil` — oportunidades do Funil/CRM (docs/regras-negocio.md secao 5).
 * Multi-tenant (`conta_id` em toda query).
 *
 * WHITE-LABEL: `etapa` é ÍNDICE (0..3), NUNCA o nome — quem nomeia as etapas é o
 * preset de nicho do tenant (src/lib/nichos). Trocar o nicho renomeia o funil
 * inteiro sem tocar nestes dados.
 */
import { pgTable, uuid, text, integer, timestamp, boolean, index } from "drizzle-orm/pg-core";

import { contas } from "./contas";

/** Origem do lead — mesma lista da UI (src/lib/mocks/funil.ts). */
export const ORIGENS_FUNIL = ["WhatsApp", "Instagram", "Anúncio", "Indicação"] as const;
export type OrigemFunilDb = (typeof ORIGENS_FUNIL)[number];

export const contasFunil = pgTable(
  "contas_funil",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // --- multi-tenant ---
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    // --- dominio ---
    nome: text("nome").notNull(),
    /** Índice da etapa no preset do nicho (0..3). NUNCA o nome da etapa. */
    etapa: integer("etapa").notNull().default(0),
    /** Valor estimado em reais inteiros (a UI já arredonda em formatarReais). */
    valor: integer("valor").notNull().default(0),
    origem: text("origem").notNull(), // OrigemFunilDb
    /** Iniciais do responsável (MS/JP/AL…). */
    responsavel: text("responsavel").notNull(),
    // ponytail: dias_na_etapa é int estático (reset a 0 no move), não computado de
    // timestamp — espelha o mock; "aging" ao vivo fica como upgrade futuro.
    dias_na_etapa: integer("dias_na_etapa").notNull().default(0),
    /** Detalhe livre do card (o que o cliente quer). */
    detalhe: text("detalhe"),
    /** Posição no catálogo de detalhes do nicho (fallback quando `detalhe` é nulo). */
    indice_detalhe: integer("indice_detalhe").notNull().default(0),

    // --- auditoria OBRIGATORIA (5 colunas) ---
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("funil_conta_idx").on(t.conta_id),
    index("funil_conta_etapa_idx").on(t.conta_id, t.etapa),
  ],
);

export type OportunidadeDb = typeof contasFunil.$inferSelect;
export type NovaOportunidadeDb = typeof contasFunil.$inferInsert;
