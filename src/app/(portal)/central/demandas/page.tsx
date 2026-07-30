import { listarDemandas } from "@/lib/db/queries/central";
import { DemandasCliente } from "./_components/demandas-cliente";

// As demandas vêm do banco por request.
export const dynamic = "force-dynamic";

/**
 * Demandas dos clientes (Central Orbital) — tickets de TODAS as contas.
 *
 * RBAC (docs/rbac.md): a Central e EXCLUSIVA do papel "orbital". A guarda REAL
 * seria aqui no servidor (temPermissao(sessao, "central-demandas:ver")), mas a
 * auth mockada devolve SEMPRE o Dono (login real vem depois) — barrar no server
 * criaria loop de redirect com o Shell (que ja manda o Dono para /painel).
 * Por isso o componente CLIENTE checa useSessao() e retorna null quando o papel
 * nao e "orbital". Quando o login real existir, getSessao devolve o papel e esta
 * page pode guardar no servidor com redirect("/painel").
 */
export default async function CentralDemandasPage() {
  const demandas = await listarDemandas();
  return <DemandasCliente demandasIniciais={demandas} />;
}
