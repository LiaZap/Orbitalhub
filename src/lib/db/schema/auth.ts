/**
 * Tabelas de infraestrutura do Better Auth (session/account/verification).
 * O `user` do Better Auth É a tabela `contas_usuarios` (unificada — ver
 * schema/configuracoes.ts + lib/auth.ts). Estas 3 são infra de auth pura, sem
 * `conta_id`/soft-delete (exceção sancionada no check-compliance).
 * `password` (login e-mail+senha) fica em `account` (providerId="credential").
 *
 * As CHAVES JS ficam em camelCase (o Better Auth acessa por propriedade:
 * `session.expiresAt`, `session.userId`…); as COLUNAS ficam snake_case (convenção).
 */
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { contasUsuarios } from "./configuracoes";

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: uuid("user_id")
    .notNull()
    .references(() => contasUsuarios.id, { onDelete: "restrict" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: uuid("user_id")
    .notNull()
    .references(() => contasUsuarios.id, { onDelete: "restrict" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
