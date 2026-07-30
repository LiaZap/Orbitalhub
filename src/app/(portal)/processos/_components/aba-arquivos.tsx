"use client";

import { TOM_EXTENSAO, type Arquivo } from "@/lib/mocks/processos";
import { cn } from "@/lib/utils";
import { EstadoVazio } from "./estado-vazio";

export interface AbaArquivosProps {
  arquivos: readonly Arquivo[];
  onBaixar: (arquivo: Arquivo) => void;
}

/** O mock diz o TOM da extensao; aqui ele vira o azulejo translucido do icone. */
const AZULEJO_DO_TOM: Record<"primario" | "erro" | "informativo", string> = {
  primario: "bg-primario/12 text-primario",
  erro: "bg-erro/12 text-erro",
  informativo: "bg-ciano/12 text-ciano",
};

/** Aba ARQUIVOS — tudo que a agencia e o cliente trocaram, em grid. */
export function AbaArquivos({ arquivos, onBaixar }: AbaArquivosProps) {
  if (arquivos.length === 0) {
    return (
      <EstadoVazio
        titulo="Nenhum arquivo por aqui"
        descricao="Logos, contratos e materiais compartilhados com a Orbital aparecem nesta prateleira."
        simbolo="📁"
      />
    );
  }

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-3.5">
      {arquivos.map((arquivo, i) => (
        <button
          key={arquivo.id}
          type="button"
          onClick={() => onBaixar(arquivo)}
          aria-label={`Baixar ${arquivo.nome} · ${arquivo.extensao} · ${arquivo.tamanho}`}
          style={{ animationDelay: `${i * 50}ms` }}
          className={cn(
            "cursor-pointer rounded-card border border-borda bg-surface p-4 text-left",
            "transition-colors duration-150 ease-out hover:border-primario/40",
            "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
            "motion-safe:animate-rise",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "flex size-11 items-center justify-center rounded-[10px] text-[10px] font-bold tracking-[0.04em]",
              AZULEJO_DO_TOM[TOM_EXTENSAO[arquivo.extensao]],
            )}
          >
            {arquivo.extensao}
          </span>

          <span className="mt-3 block text-[13px] leading-[1.3] font-semibold text-txt-primary">
            {arquivo.nome}
          </span>
          <span className="mt-0.5 block text-[11px] text-txt-muted">
            {arquivo.extensao} · {arquivo.tamanho}
          </span>
        </button>
      ))}
    </div>
  );
}
