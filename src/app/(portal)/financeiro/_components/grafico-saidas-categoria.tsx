"use client";

import { Card, CardTitulo } from "@/components/ui/card";
import { moeda, type ResumoFinanceiro } from "@/lib/mocks/financeiro";

/**
 * Composição das saídas por categoria (padrão "Transfer history" do Figma):
 * anéis concêntricos, cada um mostrando quanto uma categoria pesa sobre as
 * ENTRADAS. Número central = % das entradas que viram saída. Sem toggle
 * Semana/Ano do Figma: o Financeiro só tem o fechamento do mês (não inventamos).
 */
const CATEGORIAS = [
  { chave: "custos" as const, label: "Custo dos produtos", cor: "var(--primario)" },
  { chave: "marketing" as const, label: "Marketing e anúncios", cor: "var(--ciano)" },
  { chave: "folha" as const, label: "Folha e comissões", cor: "var(--atencao)" },
  { chave: "fixas" as const, label: "Despesas fixas", cor: "var(--erro)" },
];

const TAMANHO = 168;
const CENTRO = TAMANHO / 2;
const ESPESSURA = 9;
const GAP = 6; // vão entre anéis

export function GraficoSaidasCategoria({ resumo }: { resumo: ResumoFinanceiro }) {
  const base = resumo.entradas || 1;
  const consumo = Math.round((resumo.saidas / base) * 100);

  return (
    <Card className="flex flex-col p-5 motion-safe:animate-rise" style={{ animationDelay: "300ms" }}>
      <CardTitulo>Saídas por categoria</CardTitulo>
      <p className="mt-0.5 text-[12px] text-txt-muted">Peso de cada gasto sobre as entradas</p>

      <div className="mt-4 flex flex-wrap items-center gap-6">
        <svg width={TAMANHO} height={TAMANHO} viewBox={`0 0 ${TAMANHO} ${TAMANHO}`} className="shrink-0">
          {CATEGORIAS.map((cat, i) => {
            const raio = CENTRO - ESPESSURA / 2 - i * (ESPESSURA + GAP);
            const circ = 2 * Math.PI * raio;
            const fracao = Math.min(resumo[cat.chave] / base, 1);
            return (
              <g key={cat.chave} transform={`rotate(-90 ${CENTRO} ${CENTRO})`}>
                <circle cx={CENTRO} cy={CENTRO} r={raio} fill="none" stroke="var(--border-2)" strokeWidth={ESPESSURA} />
                <circle
                  cx={CENTRO}
                  cy={CENTRO}
                  r={raio}
                  fill="none"
                  stroke={cat.cor}
                  strokeWidth={ESPESSURA}
                  strokeLinecap="round"
                  strokeDasharray={`${(circ * fracao).toFixed(1)} ${circ.toFixed(1)}`}
                />
              </g>
            );
          })}
          <text x={CENTRO} y={CENTRO - 2} textAnchor="middle" fill="var(--text-primary)" fontFamily="var(--font-display)" fontSize={22} fontWeight={700}>
            {consumo}%
          </text>
          <text x={CENTRO} y={CENTRO + 15} textAnchor="middle" fill="var(--text-muted)" fontSize={10}>
            das entradas
          </text>
        </svg>

        <ul className="flex min-w-[160px] flex-1 flex-col gap-2.5">
          {CATEGORIAS.map((cat) => (
            <li key={cat.chave} className="flex items-center gap-2.5">
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-[3px]" style={{ background: cat.cor }} />
              <span className="flex-1 text-[12.5px] text-txt-soft">{cat.label}</span>
              <span className="tabular text-[12.5px] font-semibold text-txt-primary">
                {moeda(resumo[cat.chave])}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
