import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { listarPedidos, listarProdutos } from "@/lib/db/queries/vendas";
import { contaAtualId } from "@/lib/auth/sessao";
import { marketplacesMock } from "@/lib/mocks/vendas";
import { VendasCliente } from "./_components/vendas-cliente";

// Pedidos/produtos vêm do banco por request (o Drizzle não é dinâmico sozinho).
export const dynamic = "force-dynamic";

/**
 * Vendas & E-commerce (SERVER) — resolve sessao + RBAC e busca os dados.
 *
 * RBAC (docs/rbac.md): o modulo e SO DO DONO. Gestor e Vendedor nao o veem na
 * sidebar E nao entram pela URL — quem barra de verdade e a checagem abaixo.
 * Esconder na UI nao e seguranca.
 *
 * Multi-tenant: os quatro marketplaces sao consultados SEMPRE com o contaId da
 * sessao. A UI nunca escolhe o tenant.
 */
export default async function VendasPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "vendas:ver")) redirect("/");

  const contaId = await contaAtualId(); // tenant da sessão (demo)

  // Pedidos/produtos = banco (entidades). Faturamento por canal e alertas seguem
  // do relatório mockado (agregados; não são entidades editáveis).
  const [pedidos, produtos, faturamento, alertas] = await Promise.all([
    contaId ? listarPedidos(contaId) : Promise.resolve([]),
    contaId ? listarProdutos(contaId) : Promise.resolve([]),
    marketplacesMock.faturamentoPorCanal(contaId ?? ""),
    marketplacesMock.listarAlertas(contaId ?? ""),
  ]);

  return (
    <VendasCliente
      pedidos={pedidos}
      produtosIniciais={produtos}
      faturamento={faturamento}
      alertas={alertas}
    />
  );
}
