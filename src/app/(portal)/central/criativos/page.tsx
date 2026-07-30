import { listarCriativos } from "@/lib/db/queries/criativos";
import { contaAtualId } from "@/lib/auth/sessao";
import { CAMPANHAS } from "@/lib/mocks/criativos";
import { CentralCriativosBoard } from "./_components/central-criativos-board";

// Os cards vêm do banco por request (mesma conta do cliente que a agência produz).
export const dynamic = "force-dynamic";

/**
 * Central Orbital · Produção de criativos (SERVER) — entrega os dados prontos.
 *
 * A Central e EXCLUSIVA do papel "orbital" (docs/rbac.md), mas esta page NAO
 * guarda no servidor: hoje getSessao() devolve sempre o Dono (login real vem
 * depois), e um redirect por temPermissao aqui entraria em loop com o Shell.
 * Por isso o board CLIENTE checa useSessao() e, se papel !== "orbital", retorna
 * null (o Shell ja mandou o usuario para /painel). Quando o login real existir,
 * getSessao devolve o papel e a page pode guardar no servidor.
 */
export default async function CentralCriativosPage() {
  const contaId = await contaAtualId(); // conta do cliente que a agência produz (demo)
  const criativos = contaId ? await listarCriativos(contaId) : [];
  return <CentralCriativosBoard criativos={criativos} campanhas={CAMPANHAS} />;
}
