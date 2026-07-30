import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { listarCriativos } from "@/lib/db/queries/criativos";
import { contaAtualId } from "@/lib/auth/sessao";
import { CAMPANHAS, COMENTARIOS, PINS } from "@/lib/mocks/criativos";
import { CriativosBoard } from "./_components/criativos-board";

// Os cards vêm do banco por request (pins/comentários seguem mock por ora).
export const dynamic = "force-dynamic";

/**
 * Criativos (SERVER) — resolve sessao + RBAC e entrega os dados prontos.
 *
 * O Vendedor nao tem "criativos:ver" (docs/rbac.md): a sidebar ja esconde o
 * modulo e a rota BARRA o acesso direto pela URL. Esconder na UI nao e
 * seguranca — quando as server actions existirem, cada uma revalida de novo.
 */
export default async function CriativosPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "criativos:ver")) redirect("/painel");

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  const criativos = contaId ? await listarCriativos(contaId) : [];

  return (
    <CriativosBoard
      criativos={criativos}
      pins={PINS}
      comentarios={COMENTARIOS}
      campanhas={CAMPANHAS}
    />
  );
}
