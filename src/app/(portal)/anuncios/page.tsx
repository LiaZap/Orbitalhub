import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { listarCampanhas } from "@/lib/db/queries/anuncios";
import { contaAtualId } from "@/lib/auth/sessao";
import { KPIS } from "@/lib/mocks/anuncios";
import { AnunciosCliente } from "./_components/anuncios-cliente";

// Campanhas vêm do banco por request (KPIs seguem do Painel enquanto a Meta não entra).
export const dynamic = "force-dynamic";

/**
 * Painel de Anuncios (SERVER) — resolve sessao + RBAC e passa dados prontos.
 *
 * RBAC (docs/rbac.md): o modulo e SO DO DONO. Gestor e Vendedor nao tem "anuncios"
 * na matriz — nao veem o item na sidebar e sao barrados aqui se tentarem a URL.
 * Esconder na UI nao e seguranca: quem barra de verdade e esta checagem no
 * servidor (e, no futuro, a server action que buscar os dados da Meta Ads).
 */
export default async function AnunciosPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "anuncios:ver")) redirect("/painel");

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  const campanhas = contaId ? await listarCampanhas(contaId) : [];

  return <AnunciosCliente kpis={KPIS} campanhas={campanhas} />;
}
