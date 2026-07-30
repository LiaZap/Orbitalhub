"use client";

import * as React from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Tabela ordenavel — tabular-nums, linhas divididas por `--hairline`, sem sombra.
 * Generica: `colunas` define como ler e renderizar cada campo.
 */
export interface ColunaTabela<T> {
  chave: keyof T & string;
  titulo: string;
  /** Habilita ordenacao clicando no cabecalho. */
  ordenavel?: boolean;
  alinhamento?: "esquerda" | "direita";
  /** Render customizado da celula. Sem isso, mostra o valor cru. */
  render?: (item: T) => React.ReactNode;
}

export interface TabelaProps<T> {
  colunas: readonly ColunaTabela<T>[];
  itens: readonly T[];
  chaveDe: (item: T) => string;
  /** Mensagem do estado vazio. */
  vazio?: string;
  className?: string;
}

type Direcao = "asc" | "desc";

export function Tabela<T extends Record<string, unknown>>({
  colunas,
  itens,
  chaveDe,
  vazio = "Nenhum registro por aqui.",
  className,
}: TabelaProps<T>) {
  const [ordem, setOrdem] = React.useState<{ chave: string; direcao: Direcao } | null>(null);

  const ordenados = React.useMemo(() => {
    if (!ordem) return itens;
    const copia = [...itens];
    copia.sort((a, b) => {
      const va = a[ordem.chave];
      const vb = b[ordem.chave];
      if (typeof va === "number" && typeof vb === "number") {
        return ordem.direcao === "asc" ? va - vb : vb - va;
      }
      const sa = String(va ?? "");
      const sb = String(vb ?? "");
      return ordem.direcao === "asc"
        ? sa.localeCompare(sb, "pt-BR")
        : sb.localeCompare(sa, "pt-BR");
    });
    return copia;
  }, [itens, ordem]);

  function alternar(chave: string) {
    setOrdem((atual) =>
      atual?.chave === chave
        ? { chave, direcao: atual.direcao === "asc" ? "desc" : "asc" }
        : { chave, direcao: "asc" },
    );
  }

  if (itens.length === 0) {
    return (
      <div className="rounded-card border border-borda bg-surface p-8 text-center text-[13px] text-txt-muted">
        {vazio}
      </div>
    );
  }

  return (
    <div className={cn("overflow-x-auto rounded-card border border-borda bg-surface", className)}>
      <table className="w-full border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-hairline">
            {colunas.map((coluna) => {
              const ativa = ordem?.chave === coluna.chave;
              const Icone = !ativa
                ? ChevronsUpDown
                : ordem.direcao === "asc"
                  ? ChevronUp
                  : ChevronDown;

              return (
                <th
                  key={coluna.chave}
                  scope="col"
                  aria-sort={
                    ativa ? (ordem.direcao === "asc" ? "ascending" : "descending") : undefined
                  }
                  className={cn(
                    "px-4 py-3 text-[11px] font-medium uppercase tracking-[0.06em] text-txt-muted",
                    coluna.alinhamento === "direita" ? "text-right" : "text-left",
                  )}
                >
                  {coluna.ordenavel ? (
                    <button
                      type="button"
                      onClick={() => alternar(coluna.chave)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1.5 rounded-controle transition-colors duration-150 hover:text-txt-primary",
                        ativa && "text-txt-primary",
                        coluna.alinhamento === "direita" && "flex-row-reverse",
                      )}
                    >
                      {coluna.titulo}
                      <Icone className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  ) : (
                    coluna.titulo
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {ordenados.map((item) => (
            <tr
              key={chaveDe(item)}
              className="border-b border-hairline transition-colors duration-150 last:border-0 hover:bg-elevated"
            >
              {colunas.map((coluna) => (
                <td
                  key={coluna.chave}
                  className={cn(
                    "px-4 py-3 text-txt-soft",
                    coluna.alinhamento === "direita" && "text-right",
                  )}
                >
                  {coluna.render ? coluna.render(item) : String(item[coluna.chave] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
