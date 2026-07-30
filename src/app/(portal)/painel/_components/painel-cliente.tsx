"use client";

import * as React from "react";

import { useSessao } from "@/components/providers/sessao-provider";
import { kpisDoPainel, pendenciasDoPainel, type ResumoPainel } from "@/lib/mocks/painel";
import { cn } from "@/lib/utils";
import { LayoutA } from "./layout-a";
import { LayoutB } from "./layout-b";
import { LayoutC } from "./layout-c";
import { PainelVendedor } from "./painel-vendedor";

type Variante = "a" | "b" | "c";

const VARIANTES: readonly { chave: Variante; rotulo: string }[] = [
  { chave: "a", rotulo: "A" },
  { chave: "b", rotulo: "B" },
  { chave: "c", rotulo: "C" },
];

/**
 * Painel. O papel vem do contexto de sessao (a topbar pode trocar a persona),
 * entao a escolha do layout acontece no cliente:
 *
 *   Dono     -> layouts A/B/C + Faturamento
 *   Gestor   -> layout A fixo, sem seletor; 4o KPI vira "1a resposta do time"
 *   Vendedor -> painel pessoal
 */
export function PainelCliente({
  saudacao,
  data,
  resumo,
}: {
  saudacao: string;
  data: string;
  resumo?: ResumoPainel;
}) {
  const { sessao, papel } = useSessao();
  const [variante, setVariante] = React.useState<Variante>("a");

  const ehDono = papel === "dono";
  const ehVendedor = papel === "vendedor";
  const kpis = kpisDoPainel(papel, resumo);
  const pendencias = pendenciasDoPainel(resumo);

  // So o Dono escolhe layout (docs/rbac.md: Gestor "sem seletor de layout").
  const layout: Variante = ehDono ? variante : "a";

  return (
    <div className="mx-auto w-full max-w-[1280px] px-8 py-7">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">
            {saudacao}, {sessao.usuario.nome} 👋
          </h1>
          <p className="mt-1 text-[13px] text-txt-muted">{data}</p>
        </div>

        {ehDono && (
          <div className="flex items-center gap-1.5" role="group" aria-label="Layout do painel">
            <span className="mr-0.5 text-[11px] tracking-[0.06em] text-txt-muted">LAYOUT</span>
            {VARIANTES.map((v) => (
              <button
                key={v.chave}
                type="button"
                onClick={() => setVariante(v.chave)}
                aria-pressed={variante === v.chave}
                className={cn(
                  "size-7 cursor-pointer rounded-controle border text-[12px] font-semibold transition-colors duration-150",
                  variante === v.chave
                    ? "border-primario bg-primario text-sobre-solido"
                    : "border-borda-2 text-txt-muted hover:border-borda-4 hover:text-txt-primary",
                )}
              >
                {v.rotulo}
              </button>
            ))}
          </div>
        )}
      </header>

      {ehVendedor ? (
        <PainelVendedor nome={sessao.usuario.nome} />
      ) : layout === "b" ? (
        <LayoutB kpis={kpis} pendencias={pendencias} />
      ) : layout === "c" ? (
        <LayoutC kpis={kpis} pendencias={pendencias} />
      ) : (
        <LayoutA kpis={kpis} pendencias={pendencias} />
      )}
    </div>
  );
}
