import { Suspense } from "react";
import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { FunilConteudo } from "./_components/funil-conteudo";
import { FunilEsqueleto } from "./_components/funil-esqueleto";

// Lê o funil do banco por request (o Drizzle não é "dinâmico" aos olhos do Next
// sozinho; sem isto a rota prerenderiza estática e serviria dados do build).
export const dynamic = "force-dynamic";

/**
 * Funil / CRM (SERVER) — resolve sessao + RBAC e so entao busca os dados.
 *
 * RBAC (docs/rbac.md): Dono e Gestor tem acesso total. O Vendedor NAO tem o
 * modulo "funil" na matriz — logo `funil:ver` e falso e ele nem chega no board.
 * Esconder na sidebar nao e seguranca: a barreira e aqui (e na server action).
 *
 * O tenant sai da sessao e viaja por prop: a leitura NUNCA confia em id vindo
 * do cliente.
 */
export default async function FunilPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "funil:ver")) redirect("/painel");

  return (
    <Suspense fallback={<FunilEsqueleto />}>
      <FunilConteudo />
    </Suspense>
  );
}
