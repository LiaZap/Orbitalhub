"use client";

import { Check } from "lucide-react";

import { AnelOrbital } from "@/components/ui/anel-orbital";
import {
  BARRA_PROGRESSO,
  GRADIENTE_CAPA,
  resumoDaTrilha,
  rotuloProgresso,
  trilhaConcluida,
  type Trilha,
} from "@/lib/mocks/academy";

export interface CardTrilhaProps {
  trilha: Trilha;
  /** Indice na grade — alimenta o stagger de 50ms da animacao rise. */
  indice: number;
  onAbrir: (trilha: Trilha) => void;
}

/**
 * Card de trilha: capa, titulo, resumo, barra de progresso e, quando a trilha
 * termina, o SELO — anel orbital com o check (design-system.md secao 4: selo de
 * conclusao da Academy e um dos usos permitidos do anel).
 *
 * E um <button> de verdade: clique, Enter e Espaco funcionam de graca e o foco
 * ciano aparece sem gambiarra de tabIndex.
 */
export function CardTrilha({ trilha, indice, onAbrir }: CardTrilhaProps) {
  const concluida = trilhaConcluida(trilha);
  const resumo = resumoDaTrilha(trilha);

  return (
    <button
      type="button"
      onClick={() => onAbrir(trilha)}
      aria-label={`Abrir a trilha ${trilha.titulo} · ${resumo} · ${rotuloProgresso(trilha)}`}
      className="cursor-pointer overflow-hidden rounded-card border border-borda bg-surface text-left transition-colors duration-150 ease-out hover:border-primario/50 motion-safe:animate-rise"
      style={{ animationDelay: `${indice * 50}ms` }}
    >
      <div
        className="flex h-[110px] items-center justify-center"
        style={{ background: GRADIENTE_CAPA[trilha.capa] }}
      >
        {concluida && (
          <AnelOrbital tamanho={34}>
            <Check className="size-4 text-sucesso" strokeWidth={1.5} aria-hidden="true" />
          </AnelOrbital>
        )}
      </div>

      <div className="px-4 pt-3.5 pb-4">
        <div className="text-[14px] leading-[1.35] font-semibold text-txt-primary">
          {trilha.titulo}
        </div>
        <div className="mt-1 text-[11.5px] text-txt-muted">{resumo}</div>

        <div
          className="mt-3 h-[5px] overflow-hidden rounded-pill bg-borda"
          role="progressbar"
          aria-valuenow={trilha.progresso}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progresso da trilha ${trilha.titulo}`}
        >
          <div
            className="h-full rounded-pill"
            style={{ width: `${trilha.progresso}%`, background: BARRA_PROGRESSO }}
          />
        </div>

        <div className="mt-1.5 text-[11px] text-txt-muted">{rotuloProgresso(trilha)}</div>
      </div>
    </button>
  );
}
