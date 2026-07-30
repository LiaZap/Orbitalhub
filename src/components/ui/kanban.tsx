"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

/**
 * Kanban — HTML5 drag & drop. Coluna com fundo `--kanban-col`.
 * Chegar na coluna de celebracao dispara toast celebratorio.
 *
 * Generico: as colunas vem do preset de nicho do tenant — NUNCA hardcodar etapas.
 * Acessivel: alem do mouse, os cards sao focaveis e movem com as setas <- ->.
 */
export interface ItemKanban {
  id: string;
  /** Chave da coluna onde o card esta. */
  coluna: string;
}

export interface ColunaKanban {
  chave: string;
  titulo: string;
  /** Mostra o contador ambar ao lado do titulo (ex.: Aguardando aprovacao). */
  destacarContador?: boolean;
}

export interface KanbanProps<T extends ItemKanban> {
  colunas: readonly ColunaKanban[];
  itens: readonly T[];
  onMover: (itemId: string, colunaDestino: string) => void;
  renderCard: (item: T) => React.ReactNode;
  /**
   * Coluna que dispara o toast celebratorio. Padrao: a ultima.
   * Em Criativos a celebracao e no "Aprovado", que nao e a coluna final.
   */
  colunaCelebracao?: string;
  /** Texto do toast celebratorio. */
  mensagemCelebracao?: (item: T, coluna: ColunaKanban) => string;
  /** Rotulo acessivel do card (usado no aria-label). */
  rotuloCard?: (item: T) => string;
  /**
   * Guarda de RBAC: retorne `true` para permitir ou o MOTIVO (string) para
   * bloquear. Bloqueado = o card NAO se move e sai um toast de erro (nunca o
   * toast celebratorio). Ex.: so o Dono move criativo para "Aprovado".
   */
  podeMover?: (item: T, colunaDestino: ColunaKanban) => true | string;
  /** Abrir o card (clique, Enter ou Espaco). Sem isto o card e so arrastavel. */
  aoAbrir?: (item: T) => void;
  /** Mensagem de cada coluna vazia. */
  vazio?: string;
  className?: string;
}

export function Kanban<T extends ItemKanban>({
  colunas,
  itens,
  onMover,
  renderCard,
  colunaCelebracao,
  mensagemCelebracao,
  rotuloCard,
  podeMover,
  aoAbrir,
  vazio = "Nenhum card aqui.",
  className,
}: KanbanProps<T>) {
  const { toast } = useToast();
  const [arrastando, setArrastando] = React.useState<string | null>(null);
  const [alvo, setAlvo] = React.useState<string | null>(null);

  const celebrar = colunaCelebracao ?? colunas.at(-1)?.chave;

  const mover = React.useCallback(
    (itemId: string, colunaDestino: string) => {
      const item = itens.find((i) => i.id === itemId);
      if (!item || item.coluna === colunaDestino) return;

      const coluna = colunas.find((c) => c.chave === colunaDestino);
      if (!coluna) return;

      // RBAC antes de mexer no estado: bloqueado explica o porque em toast de erro.
      const permitido = podeMover?.(item, coluna) ?? true;
      if (permitido !== true) {
        toast(permitido, "erro");
        return;
      }

      onMover(itemId, colunaDestino);

      if (colunaDestino === celebrar) {
        toast(
          mensagemCelebracao?.(item, coluna) ?? `Card movido para ${coluna.titulo} 🛰️`,
          "sucesso",
        );
      } else {
        toast(`Card movido para ${coluna.titulo}`, "primario");
      }
    },
    [itens, colunas, onMover, celebrar, mensagemCelebracao, podeMover, toast],
  );

  /**
   * Teclado com paridade total ao mouse: setas movem de coluna (como o drag),
   * Enter/Espaco abrem o card (como o clique).
   */
  function aoTeclar(e: React.KeyboardEvent, item: T) {
    if (aoAbrir && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      aoAbrir(item);
      return;
    }
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const atual = colunas.findIndex((c) => c.chave === item.coluna);
    const destino = e.key === "ArrowLeft" ? atual - 1 : atual + 1;
    const coluna = colunas[destino];
    if (!coluna) return;
    e.preventDefault();
    mover(item.id, coluna.chave);
  }

  return (
    <div
      className={cn("grid gap-3.5", className)}
      style={{ gridTemplateColumns: `repeat(${colunas.length}, minmax(0, 1fr))` }}
    >
      {colunas.map((coluna) => {
        const daColuna = itens.filter((i) => i.coluna === coluna.chave);
        const ehAlvo = alvo === coluna.chave;

        return (
          <section
            key={coluna.chave}
            aria-label={coluna.titulo}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              setAlvo(coluna.chave);
            }}
            onDragLeave={() => setAlvo((a) => (a === coluna.chave ? null : a))}
            onDrop={(e) => {
              e.preventDefault();
              setAlvo(null);
              // O id vem do dataTransfer (o Firefox exige setData no dragstart);
              // o estado local e so o fallback.
              const id = e.dataTransfer.getData("text/plain") || arrastando;
              setArrastando(null);
              if (id) mover(id, coluna.chave);
            }}
            className={cn(
              "flex min-h-[340px] flex-col gap-2.5 rounded-card border bg-kanban p-2.5",
              "transition-colors duration-150 ease-out",
              ehAlvo ? "border-primario/50" : "border-hairline",
            )}
          >
            <header className="flex items-center justify-between gap-2 px-1 py-1">
              <span className="text-[11px] font-medium tracking-[0.06em] text-txt-muted uppercase">
                {coluna.titulo}
              </span>
              {coluna.destacarContador ? (
                <Badge tom="atencao">{daColuna.length}</Badge>
              ) : (
                <span className="tabular text-[11px] text-txt-faint">{daColuna.length}</span>
              )}
            </header>

            {daColuna.length === 0 ? (
              <p className="px-1 py-6 text-center text-[12px] text-txt-faint">{vazio}</p>
            ) : (
              daColuna.map((item) => (
                <div
                  key={item.id}
                  draggable
                  role="button"
                  tabIndex={0}
                  aria-label={`${rotuloCard?.(item) ?? "Card"} · em ${coluna.titulo}. Use as setas esquerda e direita para mover de coluna.${aoAbrir ? " Pressione Enter para abrir." : ""}`}
                  onClick={aoAbrir ? () => aoAbrir(item) : undefined}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", item.id);
                    e.dataTransfer.effectAllowed = "move";
                    setArrastando(item.id);
                  }}
                  onDragEnd={() => {
                    setArrastando(null);
                    setAlvo(null);
                  }}
                  onKeyDown={(e) => aoTeclar(e, item)}
                  className={cn(
                    "cursor-grab rounded-card border border-borda bg-surface text-left",
                    "transition-opacity duration-150 active:cursor-grabbing",
                    arrastando === item.id && "opacity-50",
                  )}
                >
                  {renderCard(item)}
                </div>
              ))
            )}
          </section>
        );
      })}
    </div>
  );
}
