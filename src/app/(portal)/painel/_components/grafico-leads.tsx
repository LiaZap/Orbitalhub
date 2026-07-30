"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer } from "recharts";

import { SERIE_LEADS } from "@/lib/mocks/painel";

/**
 * "Leads por dia" — area com gradiente azul->transparente, linha #2E6BE6 de 2px,
 * grid lines `--hairline` e ponto final ciano (design_handoff, tela 1).
 *
 * O gradiente `#areaG` vem do <SvgDefs /> montado uma unica vez no layout —
 * nao redefinir aqui.
 */
const DADOS = SERIE_LEADS.map((leads, dia) => ({ dia, leads }));
const ULTIMO = DADOS.length - 1;

interface PontoProps {
  cx?: number;
  cy?: number;
  index?: number;
}

/** So o ultimo ponto da serie ganha o marcador ciano. */
function PontoFinal({ cx, cy, index }: PontoProps) {
  if (index !== ULTIMO || cx === undefined || cy === undefined) return null;
  return <circle cx={cx} cy={cy} r={4} fill="var(--ciano)" />;
}

export function GraficoLeads({ altura = 190 }: { altura?: number }) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <AreaChart data={DADOS} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
        <CartesianGrid vertical={false} stroke="var(--hairline)" />
        <Area
          type="linear"
          dataKey="leads"
          fill="url(#areaG)"
          stroke="var(--primario)"
          strokeWidth={2}
          strokeLinejoin="round"
          isAnimationActive={false}
          dot={<PontoFinal />}
          activeDot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Legenda do eixo X, como no prototipo. */
export function EixoLeads() {
  return (
    <div className="mt-1.5 flex justify-between text-[11px] text-txt-muted">
      <span>14 jun</span>
      <span>28 jun</span>
      <span>hoje</span>
    </div>
  );
}
