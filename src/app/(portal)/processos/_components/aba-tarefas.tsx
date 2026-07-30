"use client";

import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  ROTULO_PRIORIDADE,
  TOM_PRIORIDADE,
  TOM_RESPONSAVEL,
  type Tarefa,
} from "@/lib/mocks/processos";
import { cn } from "@/lib/utils";
import { EstadoVazio } from "./estado-vazio";

export interface AbaTarefasProps {
  tarefas: readonly Tarefa[];
  onAlternar: (tarefa: Tarefa) => void;
}

/**
 * Ponto de prioridade: o mock diz o TOM, aqui vira token de cor.
 * A cor sozinha nao informa — o ponto sempre carrega aria-label.
 */
const COR_DO_TOM: Record<"erro" | "atencao" | "neutro", string> = {
  erro: "bg-erro",
  atencao: "bg-atencao",
  neutro: "bg-txt-muted",
};

/**
 * Aba TAREFAS — quem faz o que, ate quando e com que prioridade.
 * A tarefa "Enviar fotos da coleção nova" e a mesma pendencia do Painel.
 */
export function AbaTarefas({ tarefas, onAlternar }: AbaTarefasProps) {
  if (tarefas.length === 0) {
    return (
      <EstadoVazio
        titulo="Nada pendente por aqui"
        descricao="Nenhuma tarefa aberta entre você e a Orbital. Aproveite a órbita tranquila."
        simbolo="✨"
      />
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {tarefas.map((tarefa, i) => {
        const rotuloPrioridade = ROTULO_PRIORIDADE[tarefa.prioridade];

        return (
          <li
            key={tarefa.id}
            className="flex items-center gap-3 rounded-card border border-borda bg-surface px-4 py-3.5 motion-safe:animate-rise"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={tarefa.concluida}
              aria-label={
                tarefa.concluida
                  ? `Reabrir tarefa: ${tarefa.texto}`
                  : `Concluir tarefa: ${tarefa.texto}`
              }
              onClick={() => onAlternar(tarefa)}
              className={cn(
                "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border-[1.5px]",
                "transition-colors duration-150 ease-out",
                "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
                tarefa.concluida
                  ? "border-sucesso bg-sucesso/15 text-sucesso"
                  : "border-borda-4 bg-transparent hover:border-sucesso",
              )}
            >
              {tarefa.concluida && (
                <Check className="size-3" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>

            <span
              className={cn(
                "flex-1 text-[13.5px]",
                tarefa.concluida
                  ? "text-txt-muted line-through"
                  : "text-txt-primary",
              )}
            >
              {tarefa.texto}
            </span>

            <Badge tom={TOM_RESPONSAVEL[tarefa.responsavel]}>{tarefa.responsavel}</Badge>

            <span className="tabular w-[70px] text-right text-[11.5px] text-txt-muted">
              {tarefa.prazo}
            </span>

            <span
              role="img"
              aria-label={rotuloPrioridade}
              title={rotuloPrioridade}
              className={cn(
                "size-2 shrink-0 rounded-pill",
                COR_DO_TOM[TOM_PRIORIDADE[tarefa.prioridade]],
              )}
            />
          </li>
        );
      })}
    </ul>
  );
}
