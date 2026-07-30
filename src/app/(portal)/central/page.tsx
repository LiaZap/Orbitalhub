import { redirect } from "next/navigation";

import { getSessao } from "@/lib/auth/sessao";
import { listarContasClientes, listarDemandas } from "@/lib/db/queries/central";
import { CentralVisaoGeral } from "./_components/central-visao-geral";

// Contas (e os agregados de MRR) vêm do banco por request.
export const dynamic = "force-dynamic";

/**
 * Central Orbital · Visão geral (SERVER).
 *
 * A guarda de papel ("orbital") acontece no CLIENTE: a sessao mock devolve
 * SEMPRE o Dono (login real vem depois), entao um redirect no servidor baseado
 * em temPermissao entraria em loop com o Shell. Quando o login real existir,
 * getSessao devolve o papel e esta page pode guardar no servidor com
 * temPermissao(sessao, "central-visao-geral:ver").
 */
export default async function CentralVisaoGeralPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");

  const [{ contas }, demandas] = await Promise.all([listarContasClientes(), listarDemandas()]);
  const demandasAbertas = demandas.filter((d) => d.status === "Aberta").length;
  return <CentralVisaoGeral contas={contas} demandasAbertas={demandasAbertas} />;
}
