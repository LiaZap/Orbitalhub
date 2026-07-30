/**
 * Central Orbital · `central_contas` — REGISTRO das contas de clientes da AGÊNCIA.
 * NÃO tem `conta_id`: não é dado de um cliente, é a lista global da agência (como
 * um registro/diretório). Tem as 5 colunas de auditoria + soft-delete. `chave` é
 * o id estável do protótipo (c1…). `suspensa` pausa o acesso da conta. Os campos
 * de plano/mrr/saúde/fatura alimentam também Visão geral, Faturamento e Planos
 * (que migram nas fatias seguintes). `plano`/`mrr` casam com PLANOS (catálogo).
 */
import { pgTable, uuid, text, integer, boolean, timestamp, index, unique } from "drizzle-orm/pg-core";

export const centralContas = pgTable(
  "central_contas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chave: text("chave").notNull(),
    nome: text("nome").notNull(),
    iniciais: text("iniciais").notNull().default("?"),
    /** Token de cor do avatar (nunca hex). */
    cor: text("cor").notNull().default("var(--primario)"),
    segmento: text("segmento").notNull().default("varejo"), // chave de nicho
    plano: text("plano").notNull(), // casa com PLANOS[].nome
    /** MRR da conta em REAIS (= preço do plano; sem centavos nos planos). */
    mrr: integer("mrr").notNull().default(0),
    usuarios: integer("usuarios").notNull().default(1),
    desde: text("desde").notNull().default(""),
    saude: text("saude").notNull().default("ok"), // SaudeConta
    saude_msg: text("saude_msg"),
    pagamento: text("pagamento").notNull().default("Em dia"), // StatusPagamento
    proxima_cobranca: text("proxima_cobranca").notNull().default(""),
    fatura: text("fatura").notNull().default("Aberta"), // StatusFatura
    fatura_venc: text("fatura_venc").notNull().default(""),
    /** Acesso pausado pela agência (Suspensa) — separado da saúde/pagamento. */
    suspensa: boolean("suspensa").notNull().default(false),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("central_contas_idx").on(t.chave),
    unique("central_contas_chave_uq").on(t.chave),
  ],
);

export type CentralContaDb = typeof centralContas.$inferSelect;

/** Catálogo de planos do HUB (agência). `modulos` = JSON de nomes de módulo. */
export const centralPlanos = pgTable(
  "central_planos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chave: text("chave").notNull(),
    nome: text("nome").notNull(),
    /** Preço mensal em REAIS (planos não têm centavos). */
    preco: integer("preco").notNull().default(0),
    /** Módulos incluídos, como JSON de string[] ("[\"Painel\",...]"). */
    modulos: text("modulos").notNull().default("[]"),
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [unique("central_planos_chave_uq").on(t.chave)],
);

/** Demandas dos clientes (fila de tickets p/ a Equipe Orbital). */
export const centralDemandas = pgTable(
  "central_demandas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chave: text("chave").notNull(),
    conta: text("conta").notNull(),
    iniciais: text("iniciais").notNull().default("?"),
    cor: text("cor").notNull().default("var(--primario)"),
    titulo: text("titulo").notNull(),
    tipo: text("tipo").notNull(), // TipoDemanda
    status: text("status").notNull().default("Aberta"), // StatusDemanda
    quando: text("quando").notNull().default(""),
    responsavel: text("responsavel"),
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("central_demandas_idx").on(t.status),
    unique("central_demandas_chave_uq").on(t.chave),
  ],
);

/** Prospects do funil DA AGÊNCIA (venda de plano). */
export const centralProspects = pgTable(
  "central_prospects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chave: text("chave").notNull(),
    nome: text("nome").notNull(),
    /** Etapa 0..3 no funil de prospecção. */
    etapa: integer("etapa").notNull().default(0),
    /** MRR potencial em REAIS. */
    mrr_potencial: integer("mrr_potencial").notNull().default(0),
    origem: text("origem").notNull().default(""),
    responsavel: text("responsavel").notNull().default(""),
    quando: text("quando").notNull().default(""),
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [unique("central_prospects_chave_uq").on(t.chave)],
);

/**
 * Config do HUB (Gestão do HUB · agência) — single-row (chave="hub"). As flags de
 * sistema (manutenção/novas contas/beta) e o domínio base PERSISTEM aqui. O resto
 * da tela (uptime/versão/serviços/equipe) é telemetria/display, sem modelo de dados.
 */
export const centralConfig = pgTable(
  "central_config",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    chave: text("chave").notNull(),
    manutencao: boolean("manutencao").notNull().default(false),
    novas_contas: boolean("novas_contas").notNull().default(true),
    beta: boolean("beta").notNull().default(false),
    dominio_base: text("dominio_base").notNull().default(""),
    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [unique("central_config_chave_uq").on(t.chave)],
);

export type CentralPlanoDb = typeof centralPlanos.$inferSelect;
export type CentralDemandaDb = typeof centralDemandas.$inferSelect;
export type CentralProspectDb = typeof centralProspects.$inferSelect;
export type CentralConfigDb = typeof centralConfig.$inferSelect;
