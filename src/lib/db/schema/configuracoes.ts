/**
 * Configurações · Usuários & Permissões + Log de auditoria. Multi-tenant.
 * `contas_usuarios` = roster da conta (quem tem acesso; NÃO é a sessão de login,
 * que ainda é mock). `permissoes` guarda a matriz ajustada à mão (JSON) — ausente
 * = segue o papel-base. `contas_auditoria` = trilha append-only das mudanças.
 * `chave` = id estável do protótipo (u1…/a1…); novos usam uuid.
 */
import { pgTable, uuid, text, timestamp, boolean, index, unique } from "drizzle-orm/pg-core";

import { contas } from "./contas";

export const contasUsuarios = pgTable(
  "contas_usuarios",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    chave: text("chave").notNull(),
    nome: text("nome").notNull(),
    iniciais: text("iniciais").notNull().default("?"),
    /** Token de cor do avatar (nunca hex). */
    cor: text("cor").notNull().default("var(--ciano)"),
    email: text("email").notNull().default("—"),
    /** Rótulo do papel (Dono|Gestor|Vendedor|Personalizado). */
    papel: text("papel").notNull().default("Vendedor"),
    status: text("status").notNull().default("Convite pendente"), // StatusUsuario
    ultimo_acesso: text("ultimo_acesso").notNull().default("—"),
    /** Matriz de permissões ajustada à mão (JSON de MatrizEditor); nula = papel-base. */
    permissoes: text("permissoes"),

    /* Better Auth (contas_usuarios É a tabela `user`): confirmação de e-mail +
       avatar. A senha (login e-mail+senha) fica em `account`, não aqui. */
    email_verified: boolean("email_verified").notNull().default(false),
    image: text("image"),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("usuarios_conta_idx").on(t.conta_id),
    unique("usuarios_chave_uq").on(t.conta_id, t.chave),
  ],
);

export const contasAuditoria = pgTable(
  "contas_auditoria",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conta_id: uuid("conta_id")
      .notNull()
      .references(() => contas.id, { onDelete: "restrict" }),

    chave: text("chave").notNull(),
    /** Texto antes do nome ("João convidou"). */
    prefixo: text("prefixo").notNull().default(""),
    /** Nome do usuário afetado (negrito na UI). */
    alvo: text("alvo").notNull().default(""),
    /** Texto depois do nome ("como Gestor"). */
    sufixo: text("sufixo").notNull().default(""),
    /** Rótulo humano ("hoje, 08:12" / "agora" / "10/07"). */
    quando: text("quando").notNull().default("agora"),

    created_at: timestamp("created_at").notNull().defaultNow(),
    updated_at: timestamp("updated_at").notNull().defaultNow(),
    deleted_at: timestamp("deleted_at"),
    is_deleted: boolean("is_deleted").notNull().default(false),
    modified_by: uuid("modified_by").notNull(),
  },
  (t) => [
    index("auditoria_conta_idx").on(t.conta_id),
    unique("auditoria_chave_uq").on(t.conta_id, t.chave),
  ],
);

export type UsuarioDb = typeof contasUsuarios.$inferSelect;
export type AuditoriaDb = typeof contasAuditoria.$inferSelect;
