"use client";

import {
  ALTURA_GRADE,
  ALTURA_HORA,
  DIAS_DA_SEMANA,
  ESTILO_TIPO,
  HOJE,
  MARCAS_DE_HORA,
  PRIMEIRA_HORA,
  duracaoTexto,
  horaTexto,
  type Compromisso,
} from "@/lib/mocks/agenda";
import { cn } from "@/lib/utils";

export interface VisaoSemanaProps {
  itens: readonly Compromisso[];
}

/**
 * Visao SEMANA (padrao) — grade de 8h as 19h, uma coluna por dia.
 * A coluna de HOJE fica levemente azulada; o resto e so hairline.
 */
export function VisaoSemana({ itens }: VisaoSemanaProps) {
  return (
    <div className="overflow-x-auto rounded-card border border-borda bg-surface">
      <div className="min-w-[760px]">
        <div className="grid grid-cols-[44px_repeat(7,1fr)] border-b border-borda">
          <span aria-hidden="true" />
          {DIAS_DA_SEMANA.map((dia, i) => (
            <div
              key={dia.rotulo}
              className={cn(
                "px-1 py-2.5 text-center text-[10.5px] font-semibold tracking-[0.05em]",
                i === HOJE ? "text-violet-soft" : "text-txt-muted",
              )}
            >
              {dia.rotulo}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-[44px_repeat(7,1fr)]">
          <div className="relative" style={{ height: ALTURA_GRADE }}>
            {MARCAS_DE_HORA.map((hora) => (
              <span
                key={hora}
                className="absolute right-2 -translate-y-1/2 text-[10px] text-txt-muted"
                style={{ top: (hora - PRIMEIRA_HORA) * ALTURA_HORA }}
              >
                {hora}h
              </span>
            ))}
          </div>

          {DIAS_DA_SEMANA.map((dia, i) => (
            <div
              key={dia.rotulo}
              className={cn(
                "relative border-l border-hairline",
                i === HOJE && "bg-primario/5",
              )}
              style={{ height: ALTURA_GRADE }}
            >
              {itens
                .filter((item) => item.dia === i)
                .map((item) => (
                  <div
                    key={item.id}
                    title={`${item.titulo} · ${item.pessoa} · ${duracaoTexto(item.duracao)} · lembrete ${item.lembrete}`}
                    className={cn(
                      "absolute right-1 left-1 overflow-hidden rounded-controle border-l-[3px] px-1.5 py-1",
                      "text-txt-primary transition-[filter] duration-150 ease-out hover:brightness-125",
                      ESTILO_TIPO[item.tipo].bloco,
                    )}
                    style={{
                      top: (item.inicio - PRIMEIRA_HORA) * ALTURA_HORA,
                      height: item.duracao * ALTURA_HORA - 4,
                    }}
                  >
                    <span className="block text-[10px] text-txt-soft tabular">
                      {horaTexto(item.inicio)}
                    </span>
                    <span className="block text-[11px] leading-tight font-semibold">
                      {item.titulo}
                    </span>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
