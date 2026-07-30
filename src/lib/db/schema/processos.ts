/**
 * Central de Processos — 4 tabelas do painel compartilhado agência×cliente.
 * Multi-tenant (`conta_id` em toda query). `chave` = id estável do protótipo
 * (pj1/t1/a1…). Tarefas têm toggle `concluida`; solicitações viram `contas_tickets`
 * (numerados por conta). Arquivos/Projetos são leitura (upload/storage é adiado).
 */
import { pgTable, uuid, text, integer, boolean, timestamp, index, unique } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const contasProjetos = pgTable(
  "contas_projetos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id").notNull().references(() => contas.id, { onDelete: "restrict" }),
    chave: text("chave").notNull(),
    nome: text("nome").notNull(),
    responsavel: text("responsavel").notNull().default(""),
    prazo: text("prazo").notNull().default(""),
    progresso: integer("progresso").notNull().default(0), // 0-100
    status: text("status").notNull().default("Em andamento"), // StatusProjeto
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("projetos_conta_idx").on(t.conta_id),
    unique("projetos_chave_uq").on(t.conta_id, t.chave),
  ],
);

export const contasTarefas = pgTable(
  "contas_tarefas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id").notNull().references(() => contas.id, { onDelete: "restrict" }),
    chave: text("chave").notNull(),
    texto: text("texto").notNull(),
    responsavel: text("responsavel").notNull().default("Agência"), // ResponsavelTarefa
    prazo: text("prazo").notNull().default(""),
    prioridade: text("prioridade").notNull().default("media"), // Prioridade
    concluida: boolean("concluida").notNull().default(false),
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("tarefas_conta_idx").on(t.conta_id),
    unique("tarefas_chave_uq").on(t.conta_id, t.chave),
  ],
);

export const contasArquivos = pgTable(
  "contas_arquivos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id").notNull().references(() => contas.id, { onDelete: "restrict" }),
    chave: text("chave").notNull(),
    nome: text("nome").notNull(),
    extensao: text("extensao").notNull(), // Extensao (PNG|PDF|ZIP)
    /** Tamanho já formatado em pt-BR ("1,2 MB"). */
    tamanho: text("tamanho").notNull().default(""),
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("arquivos_conta_idx").on(t.conta_id),
    unique("arquivos_chave_uq").on(t.conta_id, t.chave),
  ],
);

export const contasTickets = pgTable(
  "contas_tickets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id").notNull().references(() => contas.id, { onDelete: "restrict" }),
    /** Número do chamado, sequencial por conta (proximoTicket = max+1). */
    numero: integer("numero").notNull(),
    titulo: text("titulo").notNull(),
    /** Rótulo humano ("aberta em 11/07"). */
    data: text("data").notNull().default(""),
    status: text("status").notNull().default("Em análise"), // StatusTicket
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("tickets_conta_idx").on(t.conta_id),
    unique("tickets_numero_uq").on(t.conta_id, t.numero),
  ],
);

export type ProjetoDb = typeof contasProjetos.$inferSelect;
export type TarefaDb = typeof contasTarefas.$inferSelect;
export type ArquivoDb = typeof contasArquivos.$inferSelect;
export type TicketDb = typeof contasTickets.$inferSelect;
