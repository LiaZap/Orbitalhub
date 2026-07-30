"use client";

import { Bar, BarChart, Cell, ResponsiveContainer, XAxis, YAxis } from "recharts";

import { Card, CardTitulo, LabelCaps } from "@/components/ui/card";
import { FATURAMENTO_6M } from "@/lib/mocks/painel";

const reais = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const ATUAL = FATURAMENTO_6M.length - 1; // julho, mes vigente destacado

/** Pill escura flutuante sobre a barra do mes atual (padrao "Revenue" do Figma). */
function RotuloAtual({ x = 0, y = 0, width = 0, index = 0, value = 0 }) {
  if (index !== ATUAL) return null;
  const texto = reais(value as number);
  const largura = texto.length * 7 + 20;
  const cx = x + width / 2;

  return (
    <g transform={`translate(${cx}, ${y - 14})`}>
      <rect x={-largura / 2} y={-13} width={largura} height={24} rx={6} fill="var(--bg-elevated)" stroke="var(--border-3)" />
      <text x={0} y={3} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--text-primary)">
        {texto}
      </text>
    </g>
  );
}

/**
 * Faturamento mes a mes — barras com o mes vigente (julho) destacado no azul da
 * marca e os demais em "fantasma" (--bg-elevated), com rotulo flutuante no atual.
 * Numero-heroi no topo. Serie coerente com o Financeiro (fecha em 86.320).
 */
export function GraficoFaturamento() {
  return (
    <Card className="flex flex-col p-5 motion-safe:animate-rise" style={{ animationDelay: "200ms" }}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <CardTitulo>Faturamento por mês</CardTitulo>
          <p className="mt-0.5 text-[12px] text-txt-muted">Receita consolidada das lojas</p>
        </div>
        <div className="text-right">
          <div className="tabular font-display text-[22px] font-bold text-txt-primary">
            {reais(FATURAMENTO_6M[ATUAL]!.valor)}
          </div>
          <span className="text-[12px] font-semibold text-sucesso">+9% ▲</span>
        </div>
      </div>

      <div className="mt-5">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={FATURAMENTO_6M} margin={{ top: 22, right: 4, bottom: 0, left: 4 }} barCategoryGap="28%">
            <YAxis hide domain={[0, "dataMax + 12000"]} />
            <XAxis
              dataKey="mes"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              dy={4}
            />
            <Bar dataKey="valor" radius={[6, 6, 6, 6]} isAnimationActive={false} label={<RotuloAtual />}>
              {FATURAMENTO_6M.map((_, i) => (
                <Cell key={i} fill={i === ATUAL ? "var(--primario)" : "var(--bg-elevated)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <LabelCaps className="mt-1 text-txt-faint">Últimos 6 meses</LabelCaps>
    </Card>
  );
}
