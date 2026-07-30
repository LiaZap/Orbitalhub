import { redirect } from "next/navigation";

import { contaAtualId, getSessao } from "@/lib/auth/sessao";
import { temPermissao } from "@/lib/auth/permissoes";
import { resumoPainel } from "@/lib/db/queries/painel";
import { dataPorExtenso, saudacao } from "@/lib/mocks/painel";
import { PainelCliente } from "./_components/painel-cliente";

// Lê agregados reais do DB (conversas/criativos) por request.
export const dynamic = "force-dynamic";

/**
 * Painel (SERVER) — resolve sessao + RBAC, lê os números REAIS do tenant
 * (resumoPainel) e passa prontos. Saudação/data no servidor evitam mismatch.
 */
export default async function PainelPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "painel:ver")) redirect("/");

  const contaId = await contaAtualId();
  const resumo = contaId ? await resumoPainel(contaId) : undefined;
  const agora = new Date();

  return (
    <PainelCliente saudacao={saudacao(agora)} data={dataPorExtenso(agora)} resumo={resumo} />
  );
}
