/**
 * `contas_pedidos` + `contas_produtos` — Vendas & E-commerce (multi-marketplace).
 * Multi-tenant (`conta_id` em toda query). Na integração real, pedidos/produtos
 * vêm dos marketplaces (Nuvem Shop/ML/Shopee/TikTok) e do Bling; aqui persistimos
 * o mesmo shape. Relatórios (faturamento por semana, participação) seguem
 * computados — são agregados de relatório, não entidades.
 */
import { pgTable, uuid, text, integer, boolean, timestamp, index, unique } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const contasPedidos = pgTable(
  "contas_pedidos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    numero: text("numero").notNull(), // #4321
    canal: text("canal").notNull(), // Canal (Nuvem Shop/ML/Shopee/TikTok)
    cliente: text("cliente").notNull(),
    valor_centavos: integer("valor_centavos").notNull().default(0),
    status: text("status").notNull(), // StatusPedido
    /** Rótulo de exibição do protótipo ("hoje"/"ontem"/"10/07"). */
    data_rotulo: text("data_rotulo").notNull().default(""),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("pedidos_conta_idx").on(t.conta_id),
    unique("pedidos_numero_uq").on(t.conta_id, t.numero),
  ],
);

export const contasProdutos = pgTable(
  "contas_produtos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    sku: text("sku").notNull(), // VM-114
    nome: text("nome").notNull(),
    /** Em quantos marketplaces a peça está anunciada. */
    canais: integer("canais").notNull().default(1),
    estoque: integer("estoque").notNull().default(0),
    estoque_baixo: boolean("estoque_baixo").notNull().default(false),
    preco_centavos: integer("preco_centavos").notNull().default(0),
    /** "Sincronizado com Bling" | "Divergência de estoque". */
    sync: text("sync").notNull().default("Sincronizado com Bling"),
    /** Cor da thumb (só aparência): atencao/bubble-out/primario/sucesso. */
    tinta: text("tinta").notNull().default("primario"),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("produtos_conta_idx").on(t.conta_id),
    unique("produtos_sku_uq").on(t.conta_id, t.sku),
  ],
);

export type PedidoDb = typeof contasPedidos.$inferSelect;
export type ProdutoDb = typeof contasProdutos.$inferSelect;
