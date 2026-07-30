"use client";

import { Card, CardTitulo, LabelCaps } from "@/components/ui/card";
import {
  dreDoMes,
  kpisDoFinanceiro,
  serieEntradasSaidas,
  type FiltroLoja,
  type ResumoFinanceiro,
  type TomKpi,
} from "@/lib/mocks/financeiro";
import { cn } from "@/lib/utils";
import { GraficoEntradasSaidas } from "./grafico-entradas-saidas";
import { GraficoSaidasCategoria } from "./grafico-saidas-categoria";

const COR_KPI: Record<TomKpi, string> = {
  neutro: "text-txt-primary",
  sucesso: "text-sucesso",
  erro: "text-erro",
};

export interface AbaVisaoGeralProps {
  resumo: ResumoFinanceiro;
  rotuloLoja: string;
  loja: FiltroLoja;
}

/**
 * Visao geral: os 4 KPIs do mes, o grafico Entradas x Saidas (6 meses) e o DRE
 * simplificado. Tudo sai do MESMO `resumo` — nenhum numero e digitado aqui.
 */
export function AbaVisaoGeral({ resumo, rotuloLoja, loja }: AbaVisaoGeralProps) {
  const kpis = kpisDoFinanceiro(resumo, rotuloLoja);
  const dre = dreDoMes(resumo);
  const serie = serieEntradasSaidas(loja, resumo);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        {kpis.map((kpi, i) => (
          <Card
            key={kpi.label}
            className="flex flex-col gap-0.5 px-5 py-4.5 motion-safe:animate-rise"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <LabelCaps>{kpi.label}</LabelCaps>
            <p
              className={cn(
                "tabular font-display text-[28px] leading-tight font-bold",
                COR_KPI[kpi.tom],
              )}
            >
              {kpi.valor}
            </p>
            <p className="text-[12px] text-txt-muted">{kpi.sub}</p>
          </Card>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:[grid-template-columns:2fr_1fr]">
        <Card
          className="p-5 motion-safe:animate-rise"
          style={{ animationDelay: "200ms" }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <CardTitulo>Entradas × Saídas</CardTitulo>
            <div className="flex gap-3.5">
              <span className="flex items-center gap-1.5 text-[11px] text-txt-muted">
                <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-sucesso" />
                Entradas
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-txt-muted">
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-[3px] border border-erro/50 bg-elevated"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(45deg, var(--erro) 0 1.5px, transparent 1.5px 4px)",
                  }}
                />
                Saídas
              </span>
            </div>
          </div>

          <div className="mt-3.5">
            <GraficoEntradasSaidas dados={serie} />
          </div>
        </Card>

        <Card className="p-5 motion-safe:animate-rise" style={{ animationDelay: "250ms" }}>
          <CardTitulo className="mb-3">DRE simplificado · julho</CardTitulo>

          <dl className="flex flex-col">
            {dre.map((linha) => {
              const total = linha.tipo === "total";
              return (
                <div
                  key={linha.label}
                  className={cn(
                    "flex justify-between gap-2.5",
                    total
                      ? "mt-1 border-t border-borda-2 pt-3 pb-0.5"
                      : "border-b border-hairline py-2",
                  )}
                >
                  <dt
                    className={cn(
                      total
                        ? "text-[13.5px] font-semibold text-txt-primary"
                        : linha.tipo === "saida"
                          ? "text-[12.5px] text-txt-muted"
                          : "text-[12.5px] text-txt-primary",
                    )}
                  >
                    {linha.label}
                  </dt>
                  <dd
                    className={cn(
                      "tabular",
                      total
                        ? cn(
                            "font-display text-[15px] font-bold",
                            resumo.resultado >= 0 ? "text-sucesso" : "text-erro",
                          )
                        : linha.tipo === "saida"
                          ? "text-[12.5px] font-medium text-txt-soft"
                          : "text-[12.5px] font-medium text-txt-primary",
                    )}
                  >
                    {linha.valor}
                  </dd>
                </div>
              );
            })}
          </dl>
        </Card>
      </div>

      <GraficoSaidasCategoria resumo={resumo} />
    </div>
  );
}
