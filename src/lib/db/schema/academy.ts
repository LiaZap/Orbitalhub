/**
 * `contas_trilhas_progresso` — Orbital Academy · progresso do tenant por trilha.
 * Multi-tenant (`conta_id`). O CATÁLOGO das trilhas (aulas/quiz/materiais) é
 * template white-label (mocks/academy.ts `trilhasDaConta`), igual para toda conta;
 * o que é por-tenant e PERSISTE é o progresso. `trilha` = chave estável do catálogo
 * (whatsapp/meta-ads/processos/fotografia). `concluida_em` = data do certificado
 * (carimbada; só quando progresso=100). Único por (conta, trilha).
 */
import { pgTable, uuid, text, integer, timestamp, boolean, index, unique } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const contasTrilhasProgresso = pgTable(
  "contas_trilhas_progresso",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    /** Chave da trilha no catálogo (whatsapp/meta-ads/processos/fotografia). */
    trilha: text("trilha").notNull(),
    /** 0 a 100. Fonte da verdade do progresso do tenant nesta trilha. */
    progresso: integer("progresso").notNull().default(0),
    /** Data do certificado por extenso ("4 de julho de 2026"); nula até concluir. */
    concluida_em: text("concluida_em"),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("trilhas_progresso_conta_idx").on(t.conta_id),
    unique("trilhas_progresso_uq").on(t.conta_id, t.trilha),
  ],
);

export type TrilhaProgressoDb = typeof contasTrilhasProgresso.$inferSelect;
