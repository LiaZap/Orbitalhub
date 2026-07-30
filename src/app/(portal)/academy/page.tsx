import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { listarTrilhas } from "@/lib/db/queries/academy";
import { contaAtualId } from "@/lib/auth/sessao";
import { trilhasDaConta } from "@/lib/mocks/academy";
import { AcademyCliente } from "./_components/academy-cliente";

// O progresso das trilhas vem do banco por request (catálogo é template white-label).
export const dynamic = "force-dynamic";

/**
 * Orbital Academy (SERVER) — resolve sessao + RBAC e entrega os dados prontos.
 *
 * RBAC (docs/rbac.md): Academy e o unico modulo que os TRES papeis do portal
 * veem (Dono, Gestor e Vendedor). Quem NAO tem e a Equipe Orbital, que opera na
 * Central Orbital — por isso a checagem abaixo existe de verdade e nao e enfeite.
 * Esconder na UI nao e seguranca: quem barra o acesso pela URL e esta guarda.
 *
 * White-label: os nomes das trilhas e materiais levam o nome do TENANT da sessao
 * (nunca hardcodado).
 */
export default async function AcademyPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "academy:ver")) redirect("/");

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  const trilhas = contaId
    ? await listarTrilhas(contaId, sessao.conta.nome)
    : trilhasDaConta(sessao.conta.nome);

  return <AcademyCliente trilhasIniciais={trilhas} />;
}
