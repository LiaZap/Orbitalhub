import { lerConfigHub } from "@/lib/db/queries/central";
import { HubCliente } from "./_components/hub-cliente";

// As flags de sistema e o domínio base vêm do banco (o resto é telemetria/display).
export const dynamic = "force-dynamic";

/**
 * Gestão do HUB (Central Orbital) — SERVER.
 *
 * SEM redirect no servidor: a sessão mock devolve sempre o Dono (login real vem
 * depois) e o Dono não tem permissão da Central; um guard por temPermissao aqui
 * entraria em loop com o Shell. Quem barra é a guarda de cliente em HubCliente
 * (papel !== "orbital" → null) e o próprio Shell, que redireciona não-orbital
 * para /painel. Quando o login real existir, getSessao devolve o papel e esta
 * page pode guardar no servidor como as telas do portal do cliente.
 */
export default async function CentralHubPage() {
  const config = await lerConfigHub();
  return <HubCliente configInicial={config} />;
}
