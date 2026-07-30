"use client";

import { Loader2 } from "lucide-react";

import { Card, CardTitulo } from "@/components/ui/card";
import {
  contagemRegressiva,
  ESTILO_TIPO,
  HOJE,
  horaTexto,
  minutosAte,
  proximoDeHoje,
  type Compromisso,
} from "@/lib/mocks/agenda";
import { cn } from "@/lib/utils";

export interface PainelHojeProps {
  itens: readonly Compromisso[];
  /** `null` ate o cliente montar. */
  agora: Date | null;
  /** Id do compromisso cujo lembrete esta sendo enviado. */
  enviando: string | null;
  onEnviarLembrete: (compromisso: Compromisso) => void;
}

/**
 * Painel "Hoje" — contagem regressiva ate o proximo compromisso e o botao
 * "Enviar lembrete agora" (dispara o lembrete por WhatsApp fora da hora marcada).
 * O proximo compromisso da fila fica destacado.
 *
 * A lista NAO e uma regiao aria-live: o relogio anda de 30 em 30s e o leitor de
 * tela reanunciaria os compromissos a cada minuto que vira na contagem.
 */
export function PainelHoje({ itens, agora, enviando, onEnviarLembrete }: PainelHojeProps) {
  const deHoje = itens.filter((item) => item.dia === HOJE);
  const proximo = agora ? proximoDeHoje(deHoje, agora) : null;

  return (
    <Card className="p-4.5">
      <CardTitulo className="mb-3">Hoje</CardTitulo>

      {deHoje.length === 0 ? (
        <p className="text-[12.5px] leading-relaxed text-txt-muted">
          Nada marcado para hoje. Bom dia para adiantar os follow-ups. 🛰️
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {deHoje.map((item) => {
            const ehProximo = proximo?.id === item.id;
            const estaEnviando = enviando === item.id;

            return (
              <li
                key={item.id}
                className={cn(
                  "flex flex-col gap-1.5 border-b border-hairline pb-3 last:border-b-0 last:pb-0",
                  ehProximo && "rounded-card border border-primario/40 bg-primario/8 p-3",
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn("size-2 shrink-0 rounded-pill", ESTILO_TIPO[item.tipo].dot)}
                  />
                  <span className="text-[12px] text-txt-muted tabular">
                    {horaTexto(item.inicio)}
                  </span>
                  {agora && (
                    <span
                      className={cn(
                        "ml-auto text-[11px] text-ciano",
                        ehProximo && "font-semibold",
                      )}
                    >
                      {contagemRegressiva(minutosAte(item, agora))}
                    </span>
                  )}
                </div>

                <p className="text-[13px] leading-snug font-medium text-txt-primary">
                  {item.titulo}
                </p>

                <button
                  type="button"
                  onClick={() => onEnviarLembrete(item)}
                  disabled={estaEnviando}
                  aria-label={`Enviar lembrete agora de ${item.titulo}`}
                  className={cn(
                    "flex cursor-pointer items-center gap-1.5 self-start rounded-pill",
                    "border border-primario/50 px-2.5 py-1 text-[10.5px] font-medium text-violet-soft",
                    "transition-colors duration-150 ease-out hover:bg-primario/12",
                    "disabled:pointer-events-none disabled:opacity-55",
                  )}
                >
                  {estaEnviando && (
                    <Loader2
                      className="size-3 motion-safe:animate-spin"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  )}
                  {estaEnviando ? "Enviando…" : "Enviar lembrete agora"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
