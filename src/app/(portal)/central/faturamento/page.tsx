import { listarContasClientes } from "@/lib/db/queries/central";
import { mrrTotal } from "@/lib/mocks/central";
import { FaturamentoCliente } from "./_components/faturamento-cliente";

// Contas e MRR vêm do banco por request.
export const dynamic = "force-dynamic";

/**
 * Faturamento da agencia (SERVER) — Central Orbital.
 *
 * RBAC (docs/rbac.md): a Central e EXCLUSIVA do papel "orbital". NAO da para
 * guardar aqui no servidor por temPermissao porque getSessao() hoje devolve
 * SEMPRE o Dono (login real vem depois) — um redirect no servidor entraria em
 * loop com o Shell. Quem barra e o componente cliente: checa useSessao() e
 * retorna null quando papel !== "orbital" (o Shell ja mandou o usuario para
 * /painel). Quando o login real existir, getSessao devolve o papel e esta page
 * pode guardar no servidor.
 *
 * Dados vem de src/lib/mocks/central.ts (fonte unica; nunca redigitar numeros).
 */
export default async function CentralFaturamentoPage() {
  const { contas } = await listarContasClientes();
  return <FaturamentoCliente contas={contas} mrrTotal={mrrTotal(contas)} />;
}
