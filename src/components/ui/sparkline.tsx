import { cn } from "@/lib/utils";

/**
 * Sparkline — mini gráfico de tendência inline (padrão do Figma "Program task").
 * SVG puro: Recharts seria exagero para ~90x36px. Cor via token (padrão ciano),
 * ponto no último valor. Sem eixos, sem tooltip — é só a forma da tendência.
 */
export function Sparkline({
  serie,
  cor = "var(--ciano)",
  largura = 92,
  altura = 34,
  className,
}: {
  serie: readonly number[];
  /** Cor da linha e do ponto final. */
  cor?: string;
  largura?: number;
  altura?: number;
  className?: string;
}) {
  if (serie.length < 2) return null;

  const max = Math.max(...serie);
  const min = Math.min(...serie);
  const span = max - min || 1;
  const pad = 3;
  const passo = (largura - pad * 2) / (serie.length - 1);

  const pontos = serie.map((v, i) => {
    const x = pad + i * passo;
    const y = pad + (1 - (v - min) / span) * (altura - pad * 2);
    return [x, y] as const;
  });

  const d = "M" + pontos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L");
  const ultimo = pontos[pontos.length - 1]!;

  return (
    <svg
      viewBox={`0 0 ${largura} ${altura}`}
      width={largura}
      height={altura}
      className={cn("shrink-0", className)}
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <path d={d} fill="none" stroke={cor} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={ultimo[0]} cy={ultimo[1]} r={2.4} fill={cor} />
    </svg>
  );
}
