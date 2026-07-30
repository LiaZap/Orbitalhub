import { Card, CardTitulo } from "@/components/ui/card";
import { moeda } from "@/lib/mocks/cobrancas";
import { historicoMrr, PLANOS_DO_MRR, type ContaCliente } from "@/lib/mocks/central";

/* Área do gráfico em coordenadas internas (escala uniforme via viewBox). */
const W = 560;
const H = 260;
const PAD = { top: 30, bottom: 24 };
const PLOT_H = H - PAD.top - PAD.bottom;
const LARGURA_BARRA = 88;
const GAP_SEG = 3; // vão entre segmentos empilhados

/**
 * Evolução do MRR por plano (padrão "Analytics Performance" do Figma): barras
 * empilhadas "chunky" por ano, com o total no topo. Segmentos = os 3 planos.
 * 2026 é o MRR real, DERIVADO das contas do DB (fecha em 5.650 no seed); anos
 * anteriores são ilustrativos. SVG puro (só tokens, sem hex).
 */
export function GraficoMrrAnos({ contas }: { contas: readonly ContaCliente[] }) {
  const historico = historicoMrr(contas);
  const totais = historico.map((a) => a.porPlano.reduce((s, v) => s + v, 0));
  const MAX = Math.max(...totais);
  const passoX = W / historico.length;

  return (
    <Card className="flex flex-col p-5 motion-safe:animate-rise" style={{ animationDelay: "300ms" }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitulo>Evolução do MRR por plano</CardTitulo>
          <p className="mt-0.5 text-[12px] text-txt-muted">Receita recorrente mensal, por plano</p>
        </div>
        <ul className="flex flex-wrap items-center gap-3">
          {PLANOS_DO_MRR.map((p) => (
            <li key={p.plano} className="flex items-center gap-1.5 text-[11.5px] text-txt-muted">
              <span className="size-2.5 rounded-[3px]" style={{ background: p.cor }} />
              {p.plano}
            </li>
          ))}
        </ul>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label="Evolução do MRR por plano ao longo dos anos">
        {historico.map((ano, i) => {
          const cx = passoX * (i + 0.5);
          const total = totais[i]!;
          let y = H - PAD.bottom;
          const alturaTotal = (total / MAX) * PLOT_H;

          return (
            <g key={ano.ano}>
              {/* total no topo */}
              <text
                x={cx}
                y={H - PAD.bottom - alturaTotal - 10}
                textAnchor="middle"
                fill="var(--text-primary)"
                fontFamily="var(--font-display)"
                fontSize={13}
                fontWeight={700}
              >
                {moeda(total)}
              </text>

              {ano.porPlano.map((valor, pi) => {
                if (valor <= 0) return null;
                const h = (valor / MAX) * PLOT_H - GAP_SEG;
                y -= h + GAP_SEG;
                return (
                  <rect
                    key={pi}
                    x={cx - LARGURA_BARRA / 2}
                    y={y}
                    width={LARGURA_BARRA}
                    height={Math.max(h, 2)}
                    rx={7}
                    fill={PLANOS_DO_MRR[pi]!.cor}
                  />
                );
              })}

              <text x={cx} y={H - 6} textAnchor="middle" fill="var(--text-muted)" fontSize={11}>
                {ano.ano}
              </text>
            </g>
          );
        })}
      </svg>
    </Card>
  );
}
