import { Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { Criativo } from "@/lib/mocks/criativos";
import { GRADIENTE_TIPO, IconeTipo, TOM_TIPO } from "./tipo-criativo";

/**
 * Conteudo do card do kanban: thumb com gradiente + icone do tipo, badge do
 * tipo, prazo e avatar de quem produziu (time Orbital).
 *
 * PRESENTACIONAL de proposito: quem e clicavel/focavel/arrastavel e o wrapper
 * do <Kanban> (`aoAbrir`). Um <button> aqui dentro ficaria aninhado num
 * role="button" — ARIA invalido e um stop de Tab a mais por card.
 */
export interface CardCriativoProps {
  criativo: Criativo;
}

export function CardCriativo({ criativo }: CardCriativoProps) {
  return (
    <div className="overflow-hidden rounded-card transition-colors duration-150 ease-out hover:bg-elevated motion-safe:animate-rise">
      <div
        className="flex h-[104px] items-center justify-center"
        style={{ background: GRADIENTE_TIPO[criativo.tipo] }}
      >
        {/* A thumb e escura nos dois temas, entao o icone tem cor fixa clara. */}
        <IconeTipo tipo={criativo.tipo} className="size-6 text-sobre-solido/75" />
      </div>

      <div className="px-3 py-3">
        <p className="text-[13px] leading-snug font-semibold text-txt-primary">{criativo.titulo}</p>

        <div className="mt-2.5 flex items-center gap-2">
          <Badge tom={TOM_TIPO[criativo.tipo]}>{criativo.tipo}</Badge>

          <span className="tabular ml-auto flex items-center gap-1 text-[11px] text-txt-muted">
            <Clock className="size-3" strokeWidth={1.5} aria-hidden="true" />
            {criativo.prazo}
          </span>

          <span
            title={`Enviado por ${criativo.autor} · time Orbital`}
            className="flex size-[22px] shrink-0 items-center justify-center rounded-pill bg-bubble-out text-[9px] font-semibold text-violet-soft"
          >
            {criativo.autorIniciais}
          </span>
        </div>
      </div>
    </div>
  );
}
