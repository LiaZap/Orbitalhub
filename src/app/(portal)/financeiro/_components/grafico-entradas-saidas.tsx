"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";

import { moeda, type PontoDoMes } from "@/lib/mocks/financeiro";

/**
 * Entradas x Saidas dos ultimos 6 meses — pareadas, estilo "Analytics" do Figma:
 * ENTRADAS em barra solida (destaque, verde) e SAIDAS em barra HACHURADA
 * (listras diagonais, de-enfase). Finas, canto superior arredondado.
 *
 * O ultimo mes (julho) e o resumo da tela: a barra verde E o KPI "Entradas".
 * Trocar a loja ou o % de comissao muda o grafico junto.
 */
interface DicaProps {
  active?: boolean;
  payload?: readonly { dataKey?: string | number; value?: number }[];
  label?: string;
}

function Dica({ active, payload, label }: DicaProps) {
  if (!active || !payload?.length) return null;

  const entradas = payload.find((p) => p.dataKey === "entradas")?.value ?? 0;
  const saidas = payload.find((p) => p.dataKey === "saidas")?.value ?? 0;

  return (
    <div className="rounded-controle border border-borda-3 bg-elevated px-3 py-2 text-[12px]">
      <p className="mb-1 font-semibold text-txt-primary">{label}</p>
      <p className="tabular text-sucesso">Entradas · {moeda(entradas)}</p>
      <p className="tabular text-erro">Saídas · {moeda(saidas)}</p>
    </div>
  );
}

export function GraficoEntradasSaidas({ dados }: { dados: readonly PontoDoMes[] }) {
  return (
    <ResponsiveContainer width="100%" height={210}>
      <BarChart data={[...dados]} margin={{ top: 8, right: 4, bottom: 0, left: 4 }} barGap={6}>
        <defs>
          {/* Hachura diagonal para a barra de saidas (de-enfase). */}
          <pattern id="hachuraSaidas" width={5} height={5} patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <rect width={5} height={5} fill="var(--bg-elevated)" />
            <line x1={0} y1={0} x2={0} y2={5} stroke="var(--erro)" strokeWidth={2} strokeOpacity={0.6} />
          </pattern>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--hairline)" />
        <XAxis
          dataKey="mes"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--text-muted)", fontSize: 10.5 }}
        />
        <Tooltip cursor={{ fill: "var(--hairline-faint)" }} content={<Dica />} />
        <Bar
          dataKey="entradas"
          name="Entradas"
          fill="var(--sucesso)"
          radius={[6, 6, 0, 0]}
          maxBarSize={16}
          isAnimationActive={false}
        />
        <Bar
          dataKey="saidas"
          name="Saídas"
          fill="url(#hachuraSaidas)"
          stroke="var(--erro)"
          strokeOpacity={0.5}
          radius={[6, 6, 0, 0]}
          maxBarSize={16}
          isAnimationActive={false}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
