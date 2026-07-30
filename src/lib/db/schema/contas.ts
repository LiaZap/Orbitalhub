/**
 * `contas` — a raiz do multi-tenant. TODA tabela de dado de cliente referencia
 * `contas.id` e TODA query filtra por ela (CLAUDE.md · Regras Absolutas).
 *
 * Vazamento entre contas e o bug mais grave possivel neste projeto.
 */
import { pgTable, uuid, text, timestamp, boolean, index } from "drizzle-orm/pg-core";

export const contas = pgTable(
  "contas",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // --- dominio ---
    /** Slug do tenant — resolve o white-label pelo dominio (ex.: "merlos"). */
    slug: text("slug").notNull().unique(),
    nome: text("nome").notNull(),
    monograma: text("monograma").notNull(),
    segmento: text("segmento").notNull(),
    /** Chave do preset de nicho (varejo, escola, ...). */
    nicho: text("nicho").notNull(),

    // --- auditoria OBRIGATORIA (5 colunas) ---
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    /** Usuario que fez a ultima alteracao (FK para contas_usuarios entra depois). */
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [index("contas_slug_idx").on(t.slug)],
);

export type Conta = typeof contas.$inferSelect;
export type NovaConta = typeof contas.$inferInsert;
