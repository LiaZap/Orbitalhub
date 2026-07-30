"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

import { useSessao } from "@/components/providers/sessao-provider";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { NAV_CENTRAL, NAV_PORTAL } from "@/components/shell/navegacao";
import { modulosVisiveis, usaCentralOrbital, type Papel } from "@/lib/auth/permissoes";

/** Rota inicial de cada papel. */
function rotaInicial(central: boolean): string {
  return central ? "/central" : "/painel";
}

/**
 * Shell do portal: sidebar (RBAC) + topbar + area de conteudo.
 *
 * O efeito abaixo mantem a URL COERENTE com o papel: ao trocar de persona,
 * ou ao tentar entrar direto num modulo que o papel nao ve, volta para a rota
 * inicial. Isso e coerencia de UI — NAO e seguranca: quem barra de verdade
 * e a server action, que revalida sessao + permissao + tenant.
 */
/** A rota atual e permitida para o papel? */
function rotaPermitida(papel: Papel, pathname: string): boolean {
  const central = usaCentralOrbital(papel);
  if (central !== pathname.startsWith("/central")) return false;

  const itens = central ? NAV_CENTRAL : NAV_PORTAL;
  const atual = [...itens]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));

  // Rota que nao pertence a nenhum modulo (ex.: /design-system) passa.
  if (!atual) return true;

  return modulosVisiveis(papel).includes(atual.modulo);
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [colapsada, setColapsada] = React.useState(false);
  const { papel } = useSessao();
  const router = useRouter();
  const pathname = usePathname();

  const permitida = rotaPermitida(papel, pathname);

  React.useEffect(() => {
    if (permitida) return;
    router.replace(rotaInicial(usaCentralOrbital(papel)));
  }, [permitida, papel, router]);

  return (
    <div className="flex h-screen overflow-hidden bg-deep text-txt-primary">
      <Sidebar colapsada={colapsada} onAlternar={() => setColapsada((c) => !c)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex min-h-0 flex-1 flex-col overflow-auto">
          {/* Modulo proibido NAO renderiza enquanto o redirect nao acontece —
              senao o conteudo restrito apareceria por um frame. */}
          {permitida ? children : null}
        </main>
      </div>
    </div>
  );
}
