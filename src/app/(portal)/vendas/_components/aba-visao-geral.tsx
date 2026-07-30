"use client";

import { Card, CardTitulo } from "@/components/ui/card";
import { CardKpi } from "@/components/ui/card-kpi";
import { KPIS, type AlertaOperacao, type PontoSemana } from "@/lib/mocks/vendas";
import { cn } from "@/lib/utils";
import { GraficoCanais, LegendaCanais } from "./grafico-canais";
import { TreemapCanais } from "./treemap-canais";

export interface AbaVisaoGeralProps {
  faturamento: readonly PontoSemana[];
  alertas: readonly AlertaOperacao[];
}

/** Cor do dot do alerta — mesmos tokens do Badge. */
const DOT_ALERTA: Record<AlertaOperacao["tom"], string> = {
  atencao: "bg-atencao",
  erro: "bg-erro",
  informativo: "bg-ciano",
};

/**
 * Sub-aba "Visão geral": 4 KPIs + faturamento por canal (barras empilhadas) +
 * alertas da operação.
 *
 * Os KPIs sao todos "bons" (verde), inclusive "−2 ▲" em PENDENTES DE ENVIO:
 * cair e bom. `comparacao=""` porque o proprio delta ja traz a comparacao
 * ("+4 vs. ontem"), como no prototipo.
 */
export function AbaVisaoGeral({ faturamento, alertas }: AbaVisaoGeralProps) {
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {KPIS.map((kpi, i) => (
          <CardKpi
            key={kpi.label}
            label={kpi.label}
            valor={kpi.valor}
            delta={kpi.delta}
            comparacao=""
            bom
            indice={i}
            className="px-[18px] py-4"
          />
        ))}
      </div>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <Card
          className="p-5 motion-safe:animate-rise"
          style={{ animationDelay: "200ms" }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <CardTitulo>Faturamento por canal</CardTitulo>
            <LegendaCanais />
          </div>

          <div className="mt-3.5">
            <GraficoCanais dados={faturamento} />
          </div>
        </Card>

        <Card className="p-5 motion-safe:animate-rise" style={{ animationDelay: "250ms" }}>
          <CardTitulo className="mb-3">Alertas da operação</CardTitulo>

          {alertas.length === 0 ? (
            <p className="rounded-controle bg-elevated px-3 py-4 text-center text-[12.5px] text-txt-muted">
              Nenhum alerta hoje. Suas lojas estão em órbita estável 🛰️
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {alertas.map((alerta) => (
                <li
                  key={alerta.texto}
                  className="flex items-start gap-2.5 rounded-controle bg-elevated px-3 py-[11px]"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-[5px] size-[9px] shrink-0 rounded-pill",
                      DOT_ALERTA[alerta.tom],
                    )}
                  />
                  <span className="flex-1 text-[12.5px] leading-[1.45] text-txt-soft">
                    {alerta.texto}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-4">
        <TreemapCanais />
      </div>
    </>
  );
}
