import { listarProspects } from "@/lib/db/queries/central";
import { CentralFunil } from "./_components/central-funil";

// Os prospects vêm do banco por request.
export const dynamic = "force-dynamic";

/**
 * Funil da agência (Central Orbital) — SERVER.
 *
 * RBAC (docs/rbac.md): a Central é EXCLUSIVA do papel "orbital". Hoje a auth
 * mockada (getSessao) devolve SEMPRE o Dono, então guardar no servidor por
 * `temPermissao` daria loop de redirect com o Shell. Por isso o guard vive no
 * componente cliente (CentralFunil retorna null se papel !== "orbital"; o Shell
 * já mandou o Dono para /painel). Quando o login real existir, getSessao devolve
 * o papel e esta page pode fazer o guard no servidor.
 */
export default async function CentralFunilPage() {
  const prospects = await listarProspects();
  return <CentralFunil prospectsIniciais={prospects} />;
}
