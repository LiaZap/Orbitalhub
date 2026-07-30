import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { listarContas, listarEmpresas } from "@/lib/db/queries/financeiro";
import { listarFuncionarios } from "@/lib/db/queries/financeiro-folha";
import { listarNotas } from "@/lib/db/queries/financeiro-notas";
import { contaAtualId } from "@/lib/auth/sessao";
import { FinanceiroCliente } from "./_components/financeiro-cliente";

// Empresas, contas, folha e notas vêm do banco por request.
export const dynamic = "force-dynamic";

/**
 * Financeiro (SERVER) — resolve sessao + RBAC e entrega os dados prontos.
 *
 * RBAC (docs/rbac.md): o modulo e EXCLUSIVO DO DONO. Gestor e Vendedor nao o
 * veem na sidebar e tambem nao entram pela URL — quem barra de verdade e esta
 * checagem no servidor. Esconder na UI nao e seguranca; o componente cliente
 * re-checa so por causa do "VER COMO" da topbar, que troca a persona em runtime.
 */
export default async function FinanceiroPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "financeiro:ver")) redirect("/");

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  const [empresas, contas, funcionarios, notas] = await Promise.all([
    contaId ? listarEmpresas(contaId) : Promise.resolve([]),
    contaId ? listarContas(contaId) : Promise.resolve({ contas: [], pagas: {} }),
    contaId ? listarFuncionarios(contaId) : Promise.resolve([]),
    contaId ? listarNotas(contaId) : Promise.resolve([]),
  ]);

  return (
    <FinanceiroCliente
      empresasIniciais={empresas}
      contasIniciais={contas.contas}
      pagasIniciais={contas.pagas}
      funcionariosIniciais={funcionarios}
      notasIniciais={notas}
    />
  );
}
