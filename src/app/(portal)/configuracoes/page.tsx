import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { listarAuditoria, listarUsuarios } from "@/lib/db/queries/configuracoes";
import { contaAtualId } from "@/lib/auth/sessao";
import { lerTema } from "@/lib/db/queries/tema";
import { INTEGRACOES } from "@/lib/mocks/configuracoes";
import { ACENTO_PADRAO, SIDEBAR_PADRAO } from "@/lib/tema/paletas";
import { ConfiguracoesCliente } from "./_components/configuracoes-cliente";

// Usuários e auditoria vêm do banco (Integrações e White-label seguem mock/stub).
export const dynamic = "force-dynamic";

/**
 * Configuracoes (SERVER) — resolve sessao + RBAC e passa dados prontos.
 *
 * RBAC (docs/rbac.md): a tela e do DONO e de mais ninguem. Gestor e Vendedor
 * nao a veem na sidebar e nao entram pela URL. Esconder na UI nao e seguranca —
 * quem barra de verdade e esta checagem no servidor (e, no futuro, a server
 * action de cada mutacao).
 */
export default async function ConfiguracoesPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "configuracoes:ver")) redirect("/");

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  const [usuarios, auditoria, tema] = await Promise.all([
    contaId ? listarUsuarios(contaId) : Promise.resolve([]),
    contaId ? listarAuditoria(contaId) : Promise.resolve([]),
    contaId
      ? lerTema(contaId)
      : Promise.resolve({
          acento: ACENTO_PADRAO,
          sidebar: SIDEBAR_PADRAO,
          acentoAgencia: ACENTO_PADRAO,
          sidebarAgencia: SIDEBAR_PADRAO,
          acentoDono: null,
          sidebarDono: null,
          logo: null,
        }),
  ]);

  return (
    <ConfiguracoesCliente
      usuariosIniciais={usuarios}
      auditoriaInicial={auditoria}
      integracoesIniciais={INTEGRACOES}
      temaInicial={tema}
    />
  );
}
