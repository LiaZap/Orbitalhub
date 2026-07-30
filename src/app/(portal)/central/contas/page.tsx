import { listarContasClientes, listarPlanos } from "@/lib/db/queries/central";

import { ContasCliente } from "./_components/contas-cliente";

// Contas de clientes e catálogo de planos vêm do banco por request.
export const dynamic = "force-dynamic";

/**
 * Contas de clientes (Central Orbital · SERVER).
 *
 * RBAC (docs/rbac.md): tela EXCLUSIVA do papel "orbital". A guarda NAO fica no
 * servidor porque a sessao mock devolve sempre o Dono (getSessao) — um redirect
 * por temPermissao aqui entraria em loop com o Shell. Quem barra e o componente
 * cliente (checa useSessao) + o Shell, que redireciona todo nao-orbital de
 * /central para /painel. Quando o login real existir, getSessao devolve o papel
 * e esta page (e as actions de central) podem guardar no servidor.
 */
export default async function CentralContasPage() {
  const [{ contas, suspensas }, planos] = await Promise.all([listarContasClientes(), listarPlanos()]);
  return <ContasCliente contasIniciais={contas} suspensasIniciais={suspensas} planosIniciais={planos} />;
}
