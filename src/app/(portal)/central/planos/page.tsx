import { redirect } from "next/navigation";

import { getSessao } from "@/lib/auth/sessao";
import { listarContasClientes, listarPlanos } from "@/lib/db/queries/central";
import { PlanosCliente } from "./_components/planos-cliente";

// Catálogo de planos e contas por plano vêm do banco por request.
export const dynamic = "force-dynamic";

/**
 * Central Orbital · Planos do HUB (SERVER).
 *
 * A guarda de papel ("orbital") acontece no CLIENTE: a sessao mock devolve
 * SEMPRE o Dono (login real vem depois), entao um redirect no servidor baseado
 * em temPermissao entraria em loop com o Shell. Quando o login real existir,
 * getSessao devolve o papel e esta page pode guardar no servidor com
 * temPermissao(sessao, "central-planos:ver").
 */
export default async function CentralPlanosPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");

  const [{ contas }, planos] = await Promise.all([listarContasClientes(), listarPlanos()]);
  return <PlanosCliente planosIniciais={planos} contasClientes={contas} />;
}
