"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, YAxis } from "recharts";

import { moeda, SERIE_INVESTIMENTO_X_LEADS, type PontoGrafico } from "@/lib/mocks/anuncios";

/**
 * "Investimento x Leads" — DUAS linhas (design_handoff, tela 6): investimento em
 * azul (--primario) e leads em ciano (--ciano), 2px, grid horizontal `--hairline`.
 *
 * Cada linha tem a propria escala (reais e leads nao se comparam): dois eixos Y
 * escondidos. Os fatores de folga (1.12 e 1.5) reproduzem o afastamento das duas
 * curvas do prototipo, que separa a linha de leads da de investimento.
 */

/** Balao de leitura: sem sombra (regra do design system), fundo `--bg-elevated`. */
function DicaGrafico({ ponto }: { ponto: PontoGrafico }) {
  return (
    <div className="rounded-controle border border-borda-3 bg-elevated px-3 py-2 text-[12px]">
      <p className="mb-1 text-txt-muted">Dia {ponto.dia + 1}</p>
      <p className="tabular text-txt-primary">
        <span className="text-primario">■</span> {moeda(ponto.investimento)} investidos
      </p>
      <p className="tabular text-txt-primary">
        <span className="text-ciano">■</span> {ponto.leads} leads
      </p>
    </div>
  );
}

export function GraficoInvestimentoLeads({ altura = 190 }: { altura?: number }) {
  return (
    <ResponsiveContainer width="100%" height={altura}>
      <LineChart data={SERIE_INVESTIMENTO_X_LEADS} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
        <CartesianGrid vertical={false} stroke="var(--hairline)" />

        <YAxis yAxisId="investimento" hide domain={[0, (max: number) => max * 1.12]} />
        <YAxis yAxisId="leads" hide domain={[0, (max: number) => max * 1.5]} />

        <Tooltip
          cursor={{ stroke: "var(--border-3)", strokeWidth: 1 }}
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            const ponto = payload[0]?.payload as PontoGrafico | undefined;
            return ponto ? <DicaGrafico ponto={ponto} /> : null;
          }}
        />

        <Line
          yAxisId="investimento"
          type="linear"
          dataKey="investimento"
          name="Investimento"
          stroke="var(--primario)"
          strokeWidth={2}
          strokeLinejoin="round"
          dot={false}
          activeDot={{ r: 3.5, fill: "var(--primario)", stroke: "none" }}
          isAnimationActive={false}
        />
        <Line
          yAxisId="leads"
          type="linear"
          dataKey="leads"
          name="Leads"
          stroke="var(--ciano)"
          strokeWidth={2}
          strokeLinejoin="round"
          dot={false}
          activeDot={{ r: 3.5, fill: "var(--ciano)", stroke: "none" }}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/** Legenda das duas series — os tracinhos coloridos do prototipo. */
export function LegendaGrafico() {
  return (
    <div className="flex gap-3.5">
      <span className="flex items-center gap-1.5 text-[11px] text-txt-muted">
        <span className="h-0.5 w-3.5 rounded-sm bg-primario" aria-hidden="true" />
        Investimento (R$)
      </span>
      <span className="flex items-center gap-1.5 text-[11px] text-txt-muted">
        <span className="h-0.5 w-3.5 rounded-sm bg-ciano" aria-hidden="true" />
        Leads
      </span>
    </div>
  );
}

/** Legenda do eixo X — mesma janela do grafico do Painel (30 dias). */
export function EixoGrafico() {
  return (
    <div className="mt-1.5 flex justify-between text-[11px] text-txt-muted">
      <span>14 jun</span>
      <span>28 jun</span>
      <span>hoje</span>
    </div>
  );
}
