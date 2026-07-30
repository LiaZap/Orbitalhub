import "server-only";

import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/lib/db";
import { account, session, verification } from "@/lib/db/schema/auth";
import { contasUsuarios } from "@/lib/db/schema/configuracoes";
import { emailLink, enviarEmail } from "@/lib/email";

/**
 * Better Auth — e-mail + senha, CONVITE-ONLY (sem cadastro público, docs/rbac.md).
 * O `user` É a tabela `contas_usuarios` (unificada): mapeamos os campos do Better
 * Auth para as colunas dela e expomos `conta_id`/`papel` na sessão (getSessao lê).
 * A senha vive em `account` (providerId="credential").
 */
const secretEnv = process.env.BETTER_AUTH_SECRET;
// Exige o secret em produção — mas NÃO durante o `next build` (o build roda com
// NODE_ENV=production e ainda não tem o env de runtime; senão o Docker quebraria).
const emBuild = process.env.NEXT_PHASE === "phase-production-build";
if (!secretEnv && process.env.NODE_ENV === "production" && !emBuild) {
  throw new Error("BETTER_AUTH_SECRET é obrigatório em produção (defina no .env do EasyPanel).");
}

export const auth = betterAuth({
  // Em dev, cai num valor de placeholder; em produção o `throw` acima obriga o env.
  secret: secretEnv ?? "orbital-dev-placeholder-troque-em-producao",
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user: contasUsuarios, session, account, verification },
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true, // convite-only: usuários entram pelo convite, não se cadastram
    minPasswordLength: 8,
    maxPasswordLength: 128,
    resetPasswordTokenExpiresIn: 60 * 60, // 1h
    sendResetPassword: async ({ user, url }) => {
      await enviarEmail({
        to: user.email,
        subject: "Redefinir sua senha · Orbital Hub",
        html: emailLink(
          "Redefinir senha",
          `Olá${user.name ? `, ${user.name}` : ""}. Recebemos um pedido para redefinir sua senha. O link expira em 1 hora.`,
          "Redefinir senha",
          url,
        ),
        text: `Redefina sua senha: ${url}`,
      });
    },
  },
  // CSRF: só aceita requisições do próprio domínio (+ o de dev).
  trustedOrigins: [process.env.BETTER_AUTH_URL ?? "http://localhost:3000"],
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 dias
    updateAge: 60 * 60 * 24, // renova o token a cada 1 dia de uso
  },
  // Anti-brute-force no login (em memória; 1 instância no EasyPanel — ok).
  rateLimit: { enabled: true, window: 60, max: 30 },
  user: {
    // `contas_usuarios` usa snake_case; mapeia os campos do Better Auth p/ as colunas.
    fields: {
      name: "nome",
      emailVerified: "email_verified",
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
    // Colunas extras do domínio que devem vir na sessão (getSessao usa).
    additionalFields: {
      conta_id: { type: "string", input: false, required: false },
      papel: { type: "string", input: false, required: false },
      iniciais: { type: "string", input: false, required: false },
      chave: { type: "string", input: false, required: false },
      cor: { type: "string", input: false, required: false },
      status: { type: "string", input: false, required: false },
    },
  },
  plugins: [nextCookies()],
});
