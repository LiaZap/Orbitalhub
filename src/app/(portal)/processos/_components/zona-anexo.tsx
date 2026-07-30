"use client";

import * as React from "react";
import { Paperclip, X } from "lucide-react";

import { Botao } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ZonaAnexoProps {
  anexo?: string;
  onAnexar: (nome: string | undefined) => void;
}

/**
 * Anexo da solicitacao: arrastar OU clicar (o input file fica sr-only, o label
 * e o alvo — assim o teclado tambem abre o seletor).
 * No MVP so o NOME do arquivo viaja; o upload real entra com o backend.
 */
export function ZonaAnexo({ anexo, onAnexar }: ZonaAnexoProps) {
  const [sobre, setSobre] = React.useState(false);
  const id = React.useId();

  if (anexo) {
    return (
      <div className="flex items-center gap-2 rounded-controle border border-borda-2 bg-deep px-3 py-2.5">
        <Paperclip
          className="size-4 shrink-0 text-txt-muted"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 truncate text-[12px] text-txt-soft">{anexo}</span>
        <Botao
          variante="fantasma"
          tamanho="sm"
          onClick={() => onAnexar(undefined)}
          aria-label={`Remover anexo ${anexo}`}
          className="size-7 p-0"
        >
          <X strokeWidth={1.5} aria-hidden="true" />
        </Botao>
      </div>
    );
  }

  return (
    <label
      htmlFor={id}
      onDragOver={(evento) => {
        evento.preventDefault();
        setSobre(true);
      }}
      onDragLeave={() => setSobre(false)}
      onDrop={(evento) => {
        evento.preventDefault();
        setSobre(false);
        const arquivo = evento.dataTransfer.files[0];
        if (arquivo) onAnexar(arquivo.name);
      }}
      className={cn(
        "block cursor-pointer rounded-controle border border-dashed px-3.5 py-3.5 text-center text-[12px]",
        "transition-colors duration-150 ease-out",
        "focus-within:outline-2 focus-within:outline-ciano focus-within:outline-offset-2",
        sobre
          ? "border-primario/50 text-txt-primary"
          : "border-borda-4 text-txt-muted hover:border-primario/50",
      )}
    >
      Arraste um anexo ou clique para escolher
      <input
        id={id}
        type="file"
        className="sr-only"
        onChange={(evento) => {
          const arquivo = evento.target.files?.[0];
          if (arquivo) onAnexar(arquivo.name);
        }}
      />
    </label>
  );
}
