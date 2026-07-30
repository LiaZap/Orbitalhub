"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts";

import { CANAIS, COR_CANAL, type PontoSemana } from "@/lib/mocks/vendas";

export interface GraficoCanaisProps {
  dados: readonly PontoSemana[];
  altura?: number;
}

/**
 * "Faturamento por canal" — BARRAS EMPILHADAS, uma pilha por semana
 * (design_handoff, tela 7). Nuvem Shop azul-royal · Mercado Livre ambar ·
 * Shopee vermelho · TikTok ciano — cores vindas de COR_CANAL (tokens).
 *
 * Sem eixo Y e sem tooltip, igual ao prototipo: a leitura e a PROPORCAO entre
 * canais e a tendencia de alta. As duas linhas de grade vem de `ticks` fixos —
 * sao guia visual, nao escala declarada.
 *
 * O `stroke` na cor do card e o truque que recria o respiro de 2px entre os
 * blocos da pilha (o prototipo desenha cada retangulo 2px mais baixo).
 */
export function GraficoCanais({ dados, altura = 210 }: GraficoCanaisProps) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <BarChart
        data={dados as PontoSemana[]}
        margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
        barCategoryGap="38%"
      >
        <CartesianGrid vertical={false} stroke="var(--hairline)" />
        <YAxis hide domain={[0, 34]} ticks={[12, 24]} />
        <XAxis
          dataKey="semana"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--text-muted)", fontSize: 10.5 }}
          tickMargin={6}
        />
        {CANAIS.map((canal) => (
          <Bar
            key={canal}
            dataKey={canal}
            stackId="canal"
            fill={COR_CANAL[canal]}
            stroke="var(--bg-surface)"
            strokeWidth={1.5}
            radius={3}
            maxBarSize={44}
            isAnimationActive={false}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Legenda dos 4 canais — dots coloridos no topo do card, como no prototipo. */
export function LegendaCanais() {
  return (
    <div className="flex flex-wrap gap-3">
      {CANAIS.map((canal) => (
        <span
          key={canal}
          className="flex items-center gap-1.5 text-[11px] text-txt-muted"
        >
          <span
            aria-hidden="true"
            className="size-[9px] shrink-0 rounded-pill"
            style={{ background: COR_CANAL[canal] }}
          />
          {canal}
        </span>
      ))}
    </div>
  );
}
