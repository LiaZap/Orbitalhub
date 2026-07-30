"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { Card, CardTitulo } from "@/components/ui/card";
import { PENDENCIAS, type Pendencia, type TomPendencia } from "@/lib/mocks/painel";
import { cn } from "@/lib/utils";

const DOT: Record<TomPendencia, string> = {
  atencao: "bg-atencao",
  primario: "bg-primario",
  informativo: "bg-ciano",
};

/**
 * "Aguardando sua acao" — cada pendencia e clicavel e navega para o modulo
 * (design_handoff: "Pendencias clicaveis navegam para o modulo").
 *
 * `denso` = variantes B/C do Painel.
 */
export function CartaoPendencias({
  denso = false,
  grade = false,
  pendencias = PENDENCIAS,
}: {
  denso?: boolean;
  /** Layout B mostra as pendencias em 3 colunas. */
  grade?: boolean;
  /** Pendências REAIS (do DB); default = mock. */
  pendencias?: readonly Pendencia[];
}) {
  return (
    <Card className={cn("flex flex-col", denso ? "p-4" : "p-5")}>
      <CardTitulo className={cn("mb-3", denso && "text-[15px]")}>Aguardando sua ação</CardTitulo>

      <div className={cn(grade ? "grid grid-cols-3 gap-2.5" : "flex flex-col gap-2")}>
        {pendencias.map((pendencia) => (
          <Link
            key={pendencia.texto}
            href={pendencia.href}
            className={cn(
              "flex items-center gap-2.5 rounded-controle border border-transparent bg-elevated",
              "transition-colors duration-150 ease-out hover:border-primario/40",
              grade ? "flex-col items-start gap-2 p-3.5" : denso ? "px-2.5 py-2.5" : "px-3 py-3",
            )}
          >
            <span className={cn("size-[9px] shrink-0 rounded-pill", DOT[pendencia.tom])} />
            <span
              className={cn(
                "flex-1 leading-snug",
                grade ? "text-[12.5px]" : denso ? "text-[12px]" : "text-[13px]",
              )}
            >
              {pendencia.texto}
            </span>
            {!grade && !denso && (
              <ChevronRight
                className="size-3.5 shrink-0 text-txt-muted"
                strokeWidth={2}
                aria-hidden="true"
              />
            )}
          </Link>
        ))}
      </div>
    </Card>
  );
}
