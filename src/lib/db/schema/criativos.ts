/**
 * `contas_criativos` — peças de campanha (kanban produção→aprovação→publicação).
 * Multi-tenant (`conta_id`): são do CLIENTE. O portal (Dono aprova) e a Central
 * (agência produz) leem/movem os MESMOS cards. `chave` = id estável (c1…).
 * Comentários e pins (camada de anotação) seguem mock por ora.
 */
import { pgTable, uuid, text, timestamp, boolean, index, unique } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const contasCriativos = pgTable(
  "contas_criativos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    chave: text("chave").notNull(),
    /** Coluna do kanban: producao | aguardando | aprovado | publicado. */
    coluna: text("coluna").notNull().default("producao"),
    titulo: text("titulo").notNull(),
    tipo: text("tipo").notNull(), // TipoCriativo
    prazo: text("prazo").notNull().default(""),
    campanha: text("campanha").notNull().default(""),
    autor: text("autor").notNull().default(""),
    autor_iniciais: text("autor_iniciais").notNull().default(""),
    legenda: text("legenda").notNull().default(""),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("criativos_conta_idx").on(t.conta_id),
    unique("criativos_chave_uq").on(t.conta_id, t.chave),
  ],
);

export type CriativoDb = typeof contasCriativos.$inferSelect;
