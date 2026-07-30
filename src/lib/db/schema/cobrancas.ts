/**
 * `contas_cobrancas` — documentos de cobrança/orçamento (docs/regras-negocio.md §4).
 * Multi-tenant (`conta_id` em toda query). O NOME da tela/documento é white-label
 * (preset de nicho, na UI); aqui ficam só os DADOS.
 *
 * `valor_centavos` guarda em CENTAVOS (a UI mostra centavos quando há). `vencimento`
 * é `date` (ISO). `lembrete_whatsapp` é o flag do formulário — o disparo real do
 * lembrete de vencimento (1 dia antes) reusa a fila de lembretes e entra depois.
 */
import { pgTable, uuid, text, integer, boolean, date, timestamp, index, unique } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const STATUS_COBRANCA = ["Enviado", "Aceito", "Pago", "Aguardando", "Recusado"] as const;
export type StatusCobrancaDb = (typeof STATUS_COBRANCA)[number];

export const contasCobrancas = pgTable(
  "contas_cobrancas",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    // --- multi-tenant ---
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    // --- dominio ---
    numero: text("numero").notNull(), // ORC-042
    cliente: text("cliente").notNull(),
    /** Telefone do cliente (WhatsApp) — para o link e o lembrete de vencimento. */
    telefone: text("telefone"),
    descricao: text("descricao").notNull().default(""),
    tipo: text("tipo").notNull().default("Único"), // TipoCobranca
    forma: text("forma").notNull().default("PIX"), // FormaPagamento
    /** Valor em CENTAVOS (preserva os centavos que a UI exibe). */
    valor_centavos: integer("valor_centavos").notNull().default(0),
    /** Vencimento (ISO date). */
    vencimento: date("vencimento", { mode: "string" }).notNull(),
    status: text("status").notNull().default("Enviado"), // StatusCobrancaDb
    /** Lembrar o cliente 1 dia antes do vencimento (flag do formulário). */
    lembrete_whatsapp: boolean("lembrete_whatsapp").notNull().default(true),

    // --- lembrete de vencimento (fila BullMQ; mesma semântica de contas_agenda) ---
    /** Instante de disparo = vencimento - 1 dia às 09:00 (wall-clock, sem fuso). */
    lembrar_em: timestamp("lembrar_em", { mode: "string" }),
    /** nenhum | pendente | enviando | enviado | erro | sem_destino | sem_token. */
    lembrete_status: text("lembrete_status").notNull().default("nenhum"),
    lembrete_enviado_em: timestamp("lembrete_enviado_em"),
    lembrete_job_id: text("lembrete_job_id"),

    // --- auditoria OBRIGATORIA (5 colunas) ---
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("cobrancas_conta_idx").on(t.conta_id),
    // O número da série é único por conta (ORC-042 não repete no mesmo tenant).
    unique("cobrancas_numero_uq").on(t.conta_id, t.numero),
  ],
);

export type CobrancaDb = typeof contasCobrancas.$inferSelect;
export type NovaCobrancaDb = typeof contasCobrancas.$inferInsert;
