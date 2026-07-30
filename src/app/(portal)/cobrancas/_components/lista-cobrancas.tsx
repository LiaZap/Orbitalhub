"use client";

import { Loader2, Send } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { moeda, TOM_STATUS, type Cobranca } from "@/lib/mocks/cobrancas";

export interface ListaCobrancasProps {
  itens: readonly Cobranca[];
  /** Numero do documento em envio — a linha troca o icone pelo spinner. */
  enviando: string | null;
  onEnviar: (cobranca: Cobranca) => void;
}

/**
 * Lista de documentos — um card por linha, como no prototipo hi-fi:
 * nº · cliente + descricao do nicho · tipo · forma · valor · status · enviar.
 *
 * Card (design-system.md): radius 12, fundo `--bg-surface`, borda 1px, SEM sombra.
 */
export function ListaCobrancas({ itens, enviando, onEnviar }: ListaCobrancasProps) {
  return (
    <ul className="flex flex-col gap-2">
      {itens.map((cobranca, indice) => {
        const carregando = enviando === cobranca.numero;

        return (
          <li
            key={cobranca.numero}
            className="flex items-center gap-3 rounded-card border border-borda bg-surface px-4 py-[13px] motion-safe:animate-rise"
            style={{ animationDelay: `${Math.min(indice, 6) * 40}ms` }}
          >
            <span className="tabular w-[66px] shrink-0 text-[12px] text-txt-muted">
              {cobranca.numero}
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold text-txt-primary">
                {cobranca.cliente}
              </p>
              <p className="mt-px truncate text-[11.5px] text-txt-muted">
                {cobranca.descricao}
              </p>
            </div>

            <Badge
              tom={cobranca.tipo === "Recorrente" ? "primario" : "neutro"}
              className="shrink-0"
            >
              {cobranca.tipo}
            </Badge>

            <span className="w-[52px] shrink-0 text-[11px] text-txt-muted">
              {cobranca.forma}
            </span>

            <span className="tabular w-[92px] shrink-0 text-right text-[13.5px] font-semibold text-txt-primary">
              {moeda(cobranca.valor)}
            </span>

            <Badge tom={TOM_STATUS[cobranca.status]} className="shrink-0">
              {cobranca.status}
            </Badge>

            <Botao
              variante="secundario"
              tamanho="icone"
              onClick={() => onEnviar(cobranca)}
              disabled={carregando}
              aria-label={`Enviar ${cobranca.numero} por WhatsApp para ${cobranca.cliente}`}
              className="shrink-0 border-sucesso/50 text-sucesso hover:border-sucesso hover:bg-sucesso/10 hover:text-sucesso"
            >
              {carregando ? (
                <Loader2
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="motion-safe:animate-spin"
                />
              ) : (
                <Send strokeWidth={1.5} aria-hidden="true" />
              )}
            </Botao>
          </li>
        );
      })}
    </ul>
  );
}
