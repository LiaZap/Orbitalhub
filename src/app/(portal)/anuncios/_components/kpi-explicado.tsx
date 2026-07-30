"use client";

import * as React from "react";

import { Card, LabelCaps } from "@/components/ui/card";
import type { KpiAnuncio } from "@/lib/mocks/anuncios";
import { cn } from "@/lib/utils";

export interface KpiExplicadoProps {
  kpi: KpiAnuncio;
  /** Alimenta o stagger de 50ms da animacao de entrada. */
  indice?: number;
  /**
   * Ancora o balao pela direita. Os ultimos cards da grade ficam colados na borda
   * da tela: sem isto o texto vazaria para fora e a pagina ganharia scroll lateral.
   */
  aDireita?: boolean;
}

/**
 * KPI de Anuncios: label + numero + TOOLTIP explicativo em pt-BR.
 *
 * Por que nao o <CardKpi> base: aquele card e feito para "valor + delta vs. mes
 * anterior". Aqui nao ha delta — ha uma EXPLICACAO (o leigo precisa saber o que e
 * CPL, CTR, ROAS). Entao compomos por cima dos primitivos <Card>/<LabelCaps>, como
 * manda docs/components.md ("componha por cima, nunca edite o primitivo").
 *
 * Acessibilidade: o card e focavel e aponta para o texto por `aria-describedby` —
 * leitor de tela e teclado recebem a explicacao, nao so o mouse (um `title` nativo
 * nao aparece com foco de teclado).
 */
export function KpiExplicado({ kpi, indice = 0, aDireita = false }: KpiExplicadoProps) {
  const id = React.useId();

  return (
    <div className="group relative">
      <Card
        tabIndex={0}
        aria-describedby={id}
        className="cursor-help px-[15px] py-[13px] motion-safe:animate-rise"
        style={{ animationDelay: `${indice * 50}ms` }}
      >
        <LabelCaps className="block text-[10.5px] whitespace-nowrap">{kpi.label}</LabelCaps>
        <div className="tabular mt-1 font-display text-[23px] leading-none font-bold text-txt-primary">
          {kpi.valor}
        </div>
      </Card>

      <div
        id={id}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute top-full z-20 mt-1.5 w-max max-w-[min(248px,70vw)]",
          "rounded-controle border border-borda-3 bg-elevated px-3 py-2",
          "text-[12px] leading-snug text-txt-soft",
          "opacity-0 transition-opacity duration-150 ease-out group-focus-within:opacity-100 group-hover:opacity-100",
          aDireita ? "right-0" : "left-0",
        )}
      >
        {kpi.explicacao}
      </div>
    </div>
  );
}
