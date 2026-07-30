import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { listarCobrancas } from "@/lib/db/queries/cobrancas";
import { contaAtualId } from "@/lib/auth/sessao";
import { CobrancasCliente } from "./_components/cobrancas-cliente";

// Lê as cobranças do banco por request (o Drizzle não é "dinâmico" sozinho).
export const dynamic = "force-dynamic";

/**
 * Cobrancas / Orcamentos (SERVER) — resolve sessao + RBAC e passa dados prontos.
 *
 * RBAC (docs/rbac.md): o modulo e do DONO. Gestor e Vendedor nao o veem na
 * sidebar e nao entram pela URL. Esconder na UI nao e seguranca — quem barra
 * de verdade e esta checagem no servidor (e, no futuro, a server action).
 *
 * O nome da tela e do documento NAO sao decididos aqui: vem do preset de nicho
 * do tenant, lido no cliente via useSessao(). As descricoes dos documentos
 * dependem do mesmo preset, entao sao derivadas da conta da sessao.
 */
export default async function CobrancasPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "cobrancas:ver")) redirect("/");

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  const cobrancas = contaId ? await listarCobrancas(contaId) : [];

  return <CobrancasCliente cobrancasIniciais={cobrancas} />;
}
