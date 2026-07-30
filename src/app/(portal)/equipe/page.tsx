import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { listarVendedores } from "@/lib/db/queries/equipe";
import { contaAtualId } from "@/lib/auth/sessao";
import { EquipeCliente } from "./_components/equipe-cliente";

// Vendedores vêm do banco por request.
export const dynamic = "force-dynamic";

/**
 * Equipe & Desempenho (SERVER) — resolve sessao + RBAC e passa dados prontos.
 *
 * RBAC (docs/rbac.md): Dono e Gestor tem acesso TOTAL. O Vendedor NAO tem o
 * modulo "equipe" na matriz — `equipe:ver` e falso e ele nem chega no ranking
 * (nao veria o desempenho dos colegas nem as vendas atribuidas de cada um).
 * Esconder o item na sidebar NAO e seguranca: a barreira e esta checagem no
 * servidor (e, quando os dados sairem do banco, a server action revalida).
 *
 * O tenant sai da sessao. A leitura NUNCA confia em id vindo do cliente.
 */
export default async function EquipePage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "equipe:ver")) redirect("/painel");

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  const vendedores = contaId ? await listarVendedores(contaId) : [];

  return <EquipeCliente vendedores={vendedores} />;
}
