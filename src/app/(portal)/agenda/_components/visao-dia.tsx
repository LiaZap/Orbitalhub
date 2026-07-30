"use client";

import {
  contagemRegressiva,
  duracaoTexto,
  ESTILO_TIPO,
  HOJE,
  horaTexto,
  minutosAte,
  type Compromisso,
} from "@/lib/mocks/agenda";
import { cn } from "@/lib/utils";

export interface VisaoDiaProps {
  itens: readonly Compromisso[];
  /** `null` ate o cliente montar — sem contagem no primeiro render (sem mismatch). */
  agora: Date | null;
}

/** Visao DIA — so os compromissos de hoje, com a contagem regressiva de cada um. */
export function VisaoDia({ itens, agora }: VisaoDiaProps) {
  const deHoje = itens.filter((item) => item.dia === HOJE);

  if (deHoje.length === 0) {
    return (
      <div className="rounded-card border border-borda bg-surface px-6 py-10 text-center">
        <p className="text-[13px] text-txt-muted">
          Nenhum compromisso hoje. Dia livre para vender. 🛰️
        </p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {deHoje.map((item) => (
        <li
          key={item.id}
          className="flex items-center gap-3 rounded-card border border-borda bg-surface px-4 py-3.5"
        >
          <span
            aria-hidden="true"
            className={cn("size-2 shrink-0 rounded-pill", ESTILO_TIPO[item.tipo].dot)}
          />
          <span className="w-11 shrink-0 text-[13px] text-txt-muted tabular">
            {horaTexto(item.inicio)}
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-semibold text-txt-primary">
              {item.titulo}
            </p>
            <p className="mt-0.5 text-[11.5px] text-txt-muted">
              {item.pessoa} · {duracaoTexto(item.duracao)}
            </p>
          </div>

          {agora && (
            <span className="shrink-0 text-[11.5px] text-ciano">
              {contagemRegressiva(minutosAte(item, agora))}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
