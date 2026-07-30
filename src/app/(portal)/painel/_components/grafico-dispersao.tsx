import { Card, CardTitulo } from "@/components/ui/card";
import { DISPERSAO_VENDAS } from "@/lib/mocks/painel";
import { CANAIS, COR_CANAL } from "@/lib/mocks/vendas";

/* Área do gráfico em coordenadas internas (escala uniforme via viewBox). */
const W = 640;
const H = 280;
const PAD = { top: 12, right: 14, bottom: 24, left: 46 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

const DIA_MAX = 30;
const valores = DISPERSAO_VENDAS.map((p) => p.valor);
const Y_MIN = 0;
const Y_MAX = Math.ceil(Math.max(...valores) / 200) * 200;

const px = (dia: number) => PAD.left + (dia / DIA_MAX) * PLOT_W;
const py = (v: number) => PAD.top + (1 - (v - Y_MIN) / (Y_MAX - Y_MIN)) * PLOT_H;

/** Regressão linear (mínimos quadrados) sobre todos os pontos. */
function regressao() {
  const n = DISPERSAO_VENDAS.length;
  const sx = DISPERSAO_VENDAS.reduce((s, p) => s + p.dia, 0);
  const sy = valores.reduce((s, v) => s + v, 0);
  const sxy = DISPERSAO_VENDAS.reduce((s, p) => s + p.dia * p.valor, 0);
  const sxx = DISPERSAO_VENDAS.reduce((s, p) => s + p.dia * p.dia, 0);
  const m = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  const b = (sy - m * sx) / n;
  const residuos = DISPERSAO_VENDAS.map((p) => p.valor - (m * p.dia + b));
  const desvio = Math.sqrt(residuos.reduce((s, r) => s + r * r, 0) / n);
  return { m, b, desvio };
}

const reais = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

/**
 * "Vendas do mês por canal" — dispersão (padrão "Statistic spending" do Figma):
 * pontos coloridos por marketplace, linha de tendência tracejada e banda de
 * confiança. SVG puro para controle total dos tokens (sem hex, escala uniforme).
 */
export function GraficoDispersao() {
  const { m, b, desvio } = regressao();
  const linha = (d: number) => m * d + b;

  const bandaTopo = `${px(1)},${py(linha(1) + desvio * 1.4)} ${px(DIA_MAX)},${py(linha(DIA_MAX) + desvio * 1.4)}`;
  const bandaBase = `${px(DIA_MAX)},${py(linha(DIA_MAX) - desvio * 1.4)} ${px(1)},${py(linha(1) - desvio * 1.4)}`;

  const linhasY = [0, 0.25, 0.5, 0.75, 1].map((f) => Y_MIN + f * (Y_MAX - Y_MIN));

  return (
    <Card className="flex flex-col p-5 motion-safe:animate-rise" style={{ animationDelay: "300ms" }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitulo>Vendas do mês por canal</CardTitulo>
        <ul className="flex flex-wrap items-center gap-3">
          {CANAIS.map((canal) => (
            <li key={canal} className="flex items-center gap-1.5 text-[11.5px] text-txt-muted">
              <span className="size-2.5 rounded-[3px]" style={{ background: COR_CANAL[canal] }} />
              {canal}
            </li>
          ))}
        </ul>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label="Dispersão das vendas do mês por canal, com linha de tendência">
        {/* grid + rótulos do eixo Y */}
        {linhasY.map((v) => (
          <g key={v}>
            <line x1={PAD.left} y1={py(v)} x2={W - PAD.right} y2={py(v)} stroke="var(--hairline)" />
            <text x={PAD.left - 8} y={py(v) + 3.5} textAnchor="end" fontSize={10.5} fill="var(--text-faint)">
              {reais(v)}
            </text>
          </g>
        ))}

        {/* banda de confiança em volta da tendência */}
        <polygon points={`${bandaTopo} ${bandaBase}`} fill="var(--ciano)" fillOpacity={0.1} />

        {/* linha de tendência tracejada */}
        <line
          x1={px(1)}
          y1={py(linha(1))}
          x2={px(DIA_MAX)}
          y2={py(linha(DIA_MAX))}
          stroke="var(--ciano)"
          strokeWidth={1.75}
          strokeDasharray="5 4"
        />

        {/* pontos, coloridos por canal */}
        {DISPERSAO_VENDAS.map((p, i) => (
          <rect
            key={i}
            x={px(p.dia) - 4}
            y={py(p.valor) - 4}
            width={8}
            height={8}
            rx={2.5}
            fill={COR_CANAL[p.canal]}
            fillOpacity={0.85}
          />
        ))}
      </svg>
    </Card>
  );
}
