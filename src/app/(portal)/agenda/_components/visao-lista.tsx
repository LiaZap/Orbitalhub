"use client";

import { Bell } from "lucide-react";

import {
  DIAS_DA_SEMANA,
  ESTILO_TIPO,
  horaTexto,
  type Compromisso,
} from "@/lib/mocks/agenda";
import { cn } from "@/lib/utils";

export interface VisaoListaProps {
  itens: readonly Compromisso[];
}

/** "SEG 13" -> "Seg 13" (o cabecalho da grade e CAPS; a lista, nao). */
function diaTexto(dia: number): string {
  const rotulo = DIAS_DA_SEMANA[dia]?.rotulo ?? "";
  return rotulo.charAt(0) + rotulo.slice(1).toLowerCase();
}

/** Visao LISTA — a semana inteira em linhas, com o lembrete de cada compromisso. */
export function VisaoLista({ itens }: VisaoListaProps) {
  return (
    <ul className="flex flex-col gap-2">
      {itens.map((item) => (
        <li
          key={item.id}
          className="flex items-center gap-3 rounded-card border border-borda bg-surface px-4 py-3.5"
        >
          <span
            aria-hidden="true"
            className={cn("size-2 shrink-0 rounded-pill", ESTILO_TIPO[item.tipo].dot)}
          />
          <span className="w-[104px] shrink-0 text-[12px] text-txt-muted tabular">
            {diaTexto(item.dia)} · {horaTexto(item.inicio)}
          </span>

          <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-txt-primary">
            {item.titulo}
          </span>

          <span className="hidden shrink-0 text-[11.5px] text-txt-muted sm:block">
            {item.pessoa}
          </span>

          <span
            className="flex shrink-0 items-center gap-1 rounded-pill bg-ciano/8 px-2.5 py-1 text-[10.5px] whitespace-nowrap text-ciano"
            title="Lembrete configurado"
          >
            <Bell className="size-2.5" strokeWidth={1.5} aria-hidden="true" />
            {item.lembrete}
          </span>
        </li>
      ))}
    </ul>
  );
}
