import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * ANEL ORBITAL — unico ornamento tematico da marca (design-system.md secao 4).
 * Usos permitidos e SO estes: avatar/logo da sidebar, aneis de progresso,
 * selo da Academy, estados vazios.
 *
 * Circulo com borda gradiente: wrapper padding 1.5px + gradiente de marca,
 * contendo um circulo interno `--bg-deep`.
 */
export function AnelOrbital({
  tamanho = 40,
  className,
  children,
  ouro = false,
}: {
  /** Diametro do circulo INTERNO, em px. */
  tamanho?: number;
  className?: string;
  children?: React.ReactNode;
  /** Anel dourado do 1o lugar do ranking. */
  ouro?: boolean;
}) {
  return (
    <div
      className={cn("shrink-0 rounded-pill p-[1.5px]", className)}
      style={{
        background: ouro ? "var(--gradiente-ouro)" : "var(--gradiente-marca)",
      }}
    >
      <div
        className="flex items-center justify-center rounded-pill bg-deep font-display text-[16px] font-bold tracking-[0.02em] text-txt-primary"
        style={{ width: tamanho, height: tamanho }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Anel de progresso SVG — stroke com o gradiente `#ringG` definido uma unica vez
 * em <SvgDefs /> (montado no layout). dasharray proporcional, rotate(-90).
 */
export function AnelProgresso({
  valor,
  total,
  tamanho = 92,
  espessura = 6,
  className,
  children,
}: {
  valor: number;
  total: number;
  tamanho?: number;
  /** stroke-width 3–6 conforme o design system. */
  espessura?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const raio = (tamanho - espessura) / 2;
  const circunferencia = 2 * Math.PI * raio;
  const razao = total > 0 ? Math.min(Math.max(valor / total, 0), 1) : 0;
  const preenchido = circunferencia * razao;
  const centro = tamanho / 2;

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: tamanho, height: tamanho }}
      role="img"
      aria-label={`Progresso: ${valor} de ${total}`}
    >
      <svg width={tamanho} height={tamanho} className="block">
        <circle
          cx={centro}
          cy={centro}
          r={raio}
          fill="none"
          stroke="var(--border-2)"
          strokeWidth={espessura}
        />
        <circle
          cx={centro}
          cy={centro}
          r={raio}
          fill="none"
          stroke="url(#ringG)"
          strokeWidth={espessura}
          strokeLinecap="round"
          strokeDasharray={`${preenchido} ${circunferencia - preenchido}`}
          transform={`rotate(-90 ${centro} ${centro})`}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {children}
        </div>
      )}
    </div>
  );
}
