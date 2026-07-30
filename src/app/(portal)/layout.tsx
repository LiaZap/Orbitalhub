import { redirect } from "next/navigation";

import { AplicadorTema } from "@/components/providers/aplicador-tema";
import { EmpresaProvider, type EmpresaResumo } from "@/components/providers/empresa-provider";
import { SessaoProvider } from "@/components/providers/sessao-provider";
import { Shell } from "@/components/shell/shell";
import { podeTrocarDeConta } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { contaAtualId } from "@/lib/auth/sessao";
import { listarEmpresas } from "@/lib/db/queries/financeiro";
import { lerTema } from "@/lib/db/queries/tema";
import { ACENTO_PADRAO, SIDEBAR_PADRAO } from "@/lib/tema/paletas";

// O tema white-label + as empresas do tenant vêm do banco por request.
export const dynamic = "force-dynamic";

/**
 * Layout do portal (SERVER). Resolve sessao + tenant + TEMA white-label + as
 * EMPRESAS (CNPJs do Dono) no servidor. AplicadorTema aplica o tema sem flash;
 * EmpresaProvider alimenta o seletor de empresas da topbar.
 */
export default async function PortalLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  // O seletor de empresas é do DONO (docs/rbac.md) — só busca/serializa a lista
  // p/ ele. Gestor/Vendedor não recebem os nomes das empresas no payload.
  const podeVerEmpresas = podeTrocarDeConta(sessao.papel);
  const [tema, empresasRaw] = await Promise.all([
    contaId
      ? lerTema(contaId)
      : Promise.resolve({ acento: ACENTO_PADRAO, sidebar: SIDEBAR_PADRAO, logo: null }),
    contaId && podeVerEmpresas ? listarEmpresas(contaId) : Promise.resolve([]),
  ]);

  // Só os campos que o seletor mostra — não vaza saldos/bancos pro cliente.
  const empresas: EmpresaResumo[] = empresasRaw.map((e) => ({
    id: e.id,
    nome: e.nome,
    apelido: e.apelido,
    tipo: e.tipo,
    cor: e.cor,
  }));

  return (
    <SessaoProvider sessaoInicial={sessao}>
      <AplicadorTema acento={tema.acento} sidebar={tema.sidebar} logo={tema.logo}>
        <EmpresaProvider empresas={empresas}>
          <Shell>{children}</Shell>
        </EmpresaProvider>
      </AplicadorTema>
    </SessaoProvider>
  );
}
