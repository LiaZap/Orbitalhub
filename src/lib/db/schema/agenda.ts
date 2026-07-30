/**
 * `contas_agenda` — compromissos da Agenda & Lembretes (docs/regras-negocio.md
 * secao 6). Multi-tenant (`conta_id` em toda query) e opcionalmente vinculado a
 * uma conversa (`conversa_id`) quando nasce do atendimento.
 *
 * `inicia_em` é o datetime ESTRUTURADO (substitui o antigo texto livre). Guardado
 * como wall-clock (mode "string": "2026-07-13 10:00:00") — sem conversão de fuso,
 * o que a Agenda desenha na grade é exatamente o que foi salvo.
 */
import { pgTable, uuid, text, integer, timestamp, boolean, index } from "drizzle-orm/pg-core";

import { contas } from "./contas";
import { contasConversas } from "./conversas";

/** reuniao · follow-up · entrega/prazo · pessoal (espelha TipoCompromisso da UI). */
export const TIPOS_COMPROMISSO = ["reuniao", "follow", "entrega", "pessoal"] as const;
export type TipoCompromissoDb = (typeof TIPOS_COMPROMISSO)[number];

export const contasAgenda = pgTable(
  "contas_agenda",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // --- multi-tenant ---
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),
    /** Conversa de origem (quando o compromisso nasce do atendimento). */
    conversa_id: uuid("conversa_id").references(() => contasConversas.id, {
      onDelete: "restrict",
    }),

    // --- dominio ---
    titulo: text("titulo").notNull(),
    /** Datetime estruturado, wall-clock ("YYYY-MM-DD HH:MM:SS"). */
    inicia_em: timestamp("inicia_em", { mode: "string" }).notNull(),
    duracao_min: integer("duracao_min").notNull().default(30),
    tipo: text("tipo").notNull().default("follow"), // TipoCompromissoDb
    /** Quem participa: nome (ou "Todos" quando é da equipe). Espelha Compromisso.pessoa. */
    pessoa: text("pessoa").notNull(),
    /** Rótulo pronto do lembrete (só EXIBIÇÃO): "1 hora antes · WhatsApp". */
    lembrete: text("lembrete").notNull().default(""),
    local: text("local"),

    // --- lembrete ESTRUTURADO (o que a fila BullMQ precisa; o rótulo acima é lossy) ---
    /** Antecedência em minutos: 1440=1d, 60=1h, 15=15m. NULL = sem lembrete. */
    lembrete_offset_min: integer("lembrete_offset_min"),
    lembrete_whatsapp: boolean("lembrete_whatsapp").notNull().default(false),
    lembrete_sistema: boolean("lembrete_sistema").notNull().default(false),
    /** Instante de disparo = inicia_em - offset (wall-clock, sem fuso). */
    lembrar_em: timestamp("lembrar_em", { mode: "string" }),
    /** nenhum | pendente | enviando | enviado | erro | sem_destino | sem_token. */
    lembrete_status: text("lembrete_status").notNull().default("nenhum"),
    lembrete_enviado_em: timestamp("lembrete_enviado_em"),
    /** jobId determinístico na fila (para cancelar/reagendar). */
    lembrete_job_id: text("lembrete_job_id"),

    // --- auditoria OBRIGATORIA (5 colunas) ---
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("agenda_conta_idx").on(t.conta_id),
    index("agenda_conta_inicia_idx").on(t.conta_id, t.inicia_em),
  ],
);

export type CompromissoDb = typeof contasAgenda.$inferSelect;
export type NovoCompromissoDb = typeof contasAgenda.$inferInsert;
