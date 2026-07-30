import "server-only";

import { and, asc, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasAuditoria, contasUsuarios } from "@/lib/db/schema/configuracoes";
import type {
  MatrizEditor,
  PapelLabel,
  RegistroAuditoria,
  StatusUsuario,
  UsuarioConta,
} from "@/lib/mocks/configuracoes";

/** JSON da matriz → objeto; malformado/nulo → undefined (segue o papel-base). */
function parsePermissoes(json: string | null): MatrizEditor | undefined {
  if (!json) return undefined;
  try {
    return JSON.parse(json) as MatrizEditor;
  } catch {
    return undefined;
  }
}

/** Roster de usuários do tenant. Multi-tenant + soft-delete, ordem de cadastro. */
export async function listarUsuarios(contaId: string): Promise<UsuarioConta[]> {
  const linhas = await db
    .select()
    .from(contasUsuarios)
    .where(and(eq(contasUsuarios.conta_id, contaId), eq(contasUsuarios.is_deleted, false)))
    .orderBy(asc(contasUsuarios.created_at));

  return linhas.map((u) => ({
    id: u.chave,
    nome: u.nome,
    iniciais: u.iniciais,
    cor: u.cor,
    email: u.email,
    papel: u.papel as PapelLabel,
    status: u.status as StatusUsuario,
    ultimoAcesso: u.ultimo_acesso,
    permissoes: parsePermissoes(u.permissoes),
  }));
}

/** Log de auditoria do tenant. Mais recentes primeiro (created_at desc). */
export async function listarAuditoria(contaId: string): Promise<RegistroAuditoria[]> {
  const linhas = await db
    .select()
    .from(contasAuditoria)
    .where(and(eq(contasAuditoria.conta_id, contaId), eq(contasAuditoria.is_deleted, false)))
    .orderBy(desc(contasAuditoria.created_at));

  return linhas.map((a) => ({
    id: a.chave,
    prefixo: a.prefixo,
    alvo: a.alvo,
    sufixo: a.sufixo,
    quando: a.quando,
  }));
}
