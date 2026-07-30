"use client";

import {
  DIAS_DA_SEMANA,
  ESTILO_TIPO,
  HOJE_DIA_DO_MES,
  type Compromisso,
} from "@/lib/mocks/agenda";
import { cn } from "@/lib/utils";

export interface VisaoMesProps {
  itens: readonly Compromisso[];
}

const CABECALHO = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"];

/** 1º de julho de 2026 cai numa QUARTA: a 3a celula (indice 2) da grade. */
const DESLOCAMENTO = 2;
const DIAS_DE_JUNHO = 30;
const DIAS_DE_JULHO = 31;
const CELULAS = 35;

interface Celula {
  chave: number;
  /** Numero exibido (pode ser de junho ou de agosto). */
  rotulo: number;
  numeroNoMes: number;
  noMes: boolean;
}

function celulas(): Celula[] {
  return Array.from({ length: CELULAS }, (_, i) => {
    const numeroNoMes = i - DESLOCAMENTO + 1;
    const noMes = numeroNoMes >= 1 && numeroNoMes <= DIAS_DE_JULHO;
    const rotulo = noMes
      ? numeroNoMes
      : numeroNoMes < 1
        ? DIAS_DE_JUNHO + numeroNoMes
        : numeroNoMes - DIAS_DE_JULHO;
    return { chave: i, rotulo, numeroNoMes, noMes };
  });
}

/** Visao MES — julho de 2026. Cada dia mostra ate 3 bolinhas (uma por tipo). */
export function VisaoMes({ itens }: VisaoMesProps) {
  const doDia = (numeroNoMes: number) =>
    itens.filter((item) => DIAS_DA_SEMANA[item.dia]?.numero === numeroNoMes);

  return (
    <div className="overflow-hidden rounded-card border border-borda bg-surface">
      <div className="grid grid-cols-7 border-b border-borda">
        {CABECALHO.map((dia) => (
          <div
            key={dia}
            className="p-2.5 text-center text-[10.5px] tracking-[0.05em] text-txt-muted"
          >
            {dia}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {celulas().map((celula) => {
          const compromissos = celula.noMes ? doDia(celula.numeroNoMes) : [];
          const ehHoje = celula.numeroNoMes === HOJE_DIA_DO_MES;

          return (
            <div
              key={celula.chave}
              className={cn(
                "min-h-[58px] border-b border-hairline border-l border-l-hairline-faint px-1.5 py-2.5 text-center",
                !celula.noMes && "opacity-30",
                ehHoje && "bg-primario/8",
              )}
            >
              <span
                className={cn(
                  "text-[12px] tabular",
                  ehHoje ? "font-bold text-violet-soft" : "text-txt-soft",
                )}
              >
                {celula.rotulo}
              </span>

              <div className="mt-1 flex justify-center gap-[3px]">
                {compromissos.slice(0, 3).map((item) => (
                  <span
                    key={item.id}
                    aria-hidden="true"
                    className={cn("size-[5px] rounded-pill", ESTILO_TIPO[item.tipo].dot)}
                  />
                ))}
              </div>

              {compromissos.length > 0 && (
                <span className="sr-only">
                  {compromissos.length === 1
                    ? "1 compromisso"
                    : `${compromissos.length} compromissos`}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
