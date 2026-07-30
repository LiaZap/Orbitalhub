import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import {
  listarArquivos,
  listarProjetos,
  listarTarefas,
  listarTickets,
} from "@/lib/db/queries/processos";
import { contaAtualId } from "@/lib/auth/sessao";
import { ProcessosCliente } from "./_components/processos-cliente";

// As 4 abas (projetos, tarefas, arquivos, tickets) vêm do banco por request.
export const dynamic = "force-dynamic";

/**
 * Central de Processos (SERVER) — resolve sessao + RBAC e passa dados prontos.
 *
 * RBAC (docs/rbac.md): Dono e Gestor. O Vendedor NAO ve o modulo na sidebar e
 * tambem nao entra pela URL — quem barra de verdade e esta checagem no servidor
 * (esconder na UI nao e seguranca).
 */
export default async function ProcessosPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "processos:ver")) redirect("/");

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  const [projetos, tarefas, arquivos, tickets] = await Promise.all([
    contaId ? listarProjetos(contaId) : Promise.resolve([]),
    contaId ? listarTarefas(contaId) : Promise.resolve([]),
    contaId ? listarArquivos(contaId) : Promise.resolve([]),
    contaId ? listarTickets(contaId) : Promise.resolve([]),
  ]);

  return (
    <ProcessosCliente
      projetos={projetos}
      tarefasIniciais={tarefas}
      arquivos={arquivos}
      ticketsIniciais={tickets}
    />
  );
}
