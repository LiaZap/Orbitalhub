/**
 * `contas_campanhas` — Painel de Anúncios · campanhas de tráfego pago.
 * Multi-tenant (`conta_id`). No mundo real vêm SINCRONIZADAS da Meta Ads API
 * (integração adiada, CLAUDE.md); aqui persiste o que a tela lista.
 *
 * `chave` é o id estável da campanha (cmp-01…). `investimento_centavos` em
 * CENTAVOS; `cpl` (custo por lead) é DERIVADO na query (investimento÷leads).
 * `tendencia` é a sparkline (7 pontos) como CSV. Os KPIs do topo (investimento,
 * leads, impressões…) seguem do Painel/mock enquanto a Meta não entra.
 */
import { pgTable, uuid, text, integer, timestamp, boolean, index, unique } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const STATUS_CAMPANHA = ["Ativa", "Pausada"] as const;
export type StatusCampanhaDb = (typeof STATUS_CAMPANHA)[number];

export const contasCampanhas = pgTable(
  "contas_campanhas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    /** Id estável da campanha (cmp-01…) — casa com o que a sincronização traz. */
    chave: text("chave").notNull(),
    nome: text("nome").notNull(),
    status: text("status").notNull().default("Ativa"), // StatusCampanhaDb
    /** Investimento no período, em CENTAVOS. */
    investimento_centavos: integer("investimento_centavos").notNull().default(0),
    leads: integer("leads").notNull().default(0),
    /** Sparkline dos últimos 7 dias, como CSV ("3,4,5,5,6,7,8"). */
    tendencia: text("tendencia").notNull().default(""),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("campanhas_conta_idx").on(t.conta_id),
    unique("campanhas_chave_uq").on(t.conta_id, t.chave),
  ],
);

export type CampanhaDb = typeof contasCampanhas.$inferSelect;
