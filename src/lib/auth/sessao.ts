import "server-only";

import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import type { Papel } from "@/lib/auth/permissoes";
import { db } from "@/lib/db";
import { contas } from "@/lib/db/schema/contas";
import { PAPEL_DO_LABEL, type PapelLabel } from "@/lib/mocks/configuracoes";
import type { Nicho } from "@/lib/nichos/presets";
import type { Conta, Sessao } from "@/types/sessao";

/**
 * Sessão do usuário logado (server-side), a partir do Better Auth.
 * O `user` É a linha de `contas_usuarios` (unificada) — já traz `conta_id`,
 * `papel` (rótulo) e `iniciais`. Aqui montamos a `Sessao` do app: mapeia o
 * rótulo p/ o `Papel` do sistema e carrega a conta (tenant) real. `null` = sem
 * sessão → as páginas redirecionam para /login.
 */
export async function getSessao(): Promise<Sessao | null> {
  const resultado = await auth.api.getSession({ headers: await headers() });
  if (!resultado?.user) return null;
  const u = resultado.user as typeof resultado.user & {
    conta_id?: string;
    papel?: string;
    iniciais?: string;
  };
  if (!u.conta_id) return null;

  const [c] = await db
    .select()
    .from(contas)
    .where(and(eq(contas.id, u.conta_id), eq(contas.is_deleted, false)))
    .limit(1);
  if (!c) return null;

  // "Equipe Orbital" (admin da agência) não é papel do portal do cliente — mapeia
  // direto p/ "orbital" (Central Orbital). Os demais vêm do rótulo do banco.
  const rotulo = u.papel ?? "Vendedor";
  const papel: Papel =
    rotulo === "Equipe Orbital" ? "orbital" : (PAPEL_DO_LABEL[rotulo as PapelLabel] ?? "vendedor");
  const conta: Conta = {
    id: c.id,
    nome: c.nome,
    monograma: c.monograma,
    segmento: c.segmento,
    nicho: c.nicho as Nicho,
  };

  return {
    usuario: {
      id: u.id,
      nome: u.name,
      iniciais: u.iniciais ?? "?",
      papel,
      cargo: `${u.papel ?? "Usuário"} · ${c.nome}`,
    },
    conta,
    contaId: c.id,
    papel,
  };
}

/**
 * Tenant (conta_id) da SESSÃO atual — substitui o antigo `contaIdPorSlug("merlos")`
 * fixo. `null` = sem sessão (as actions já tratam null retornando erro; as pages
 * redirecionam). É assim que o multi-tenant fica de verdade: cada request usa a
 * conta do usuário logado.
 */
export async function contaAtualId(): Promise<string | null> {
  const s = await getSessao();
  return s?.contaId ?? null;
}
