"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Modal — overlay rgba(11,14,26,0.8) + blur(4px), painel `--bg-elevated`,
 * radius 16px, animacao rise 180ms (design-system.md secao 5).
 * Radix Dialog garante focus trap e a11y.
 */
export interface ModalProps {
  aberto: boolean;
  onFechar: () => void;
  titulo: string;
  descricao?: string;
  children?: React.ReactNode;
  /** Area de acoes no rodape. */
  rodape?: React.ReactNode;
  /**
   * Acoes criticas: impede ESC e clique fora, e esconde o X.
   * Usado pelo <ModalConfirmacaoBlock>.
   */
  travado?: boolean;
  className?: string;
}

export function Modal({
  aberto,
  onFechar,
  titulo,
  descricao,
  children,
  rodape,
  travado = false,
  className,
}: ModalProps) {
  return (
    <Dialog.Root open={aberto} onOpenChange={(estado) => !estado && !travado && onFechar()}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-50 backdrop-blur-[4px]"
          style={{ background: "var(--overlay-modal)" }}
        />
        <Dialog.Content
          onEscapeKeyDown={(e) => travado && e.preventDefault()}
          onPointerDownOutside={(e) => travado && e.preventDefault()}
          onInteractOutside={(e) => travado && e.preventDefault()}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2",
            "rounded-modal border border-borda-2 bg-elevated p-6",
            "animate-[rise_0.18s_ease-out_both]",
            className,
          )}
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Dialog.Title className="font-display text-[20px] font-bold text-txt-primary">
                {titulo}
              </Dialog.Title>
              {descricao ? (
                <Dialog.Description className="mt-1 text-[13px] text-txt-muted">
                  {descricao}
                </Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{titulo}</Dialog.Description>
              )}
            </div>

            {!travado && (
              <Dialog.Close
                aria-label="Fechar"
                className="shrink-0 cursor-pointer rounded-controle p-1 text-txt-muted transition-colors duration-150 hover:bg-surface hover:text-txt-primary"
              >
                <X className="size-4" strokeWidth={1.5} />
              </Dialog.Close>
            )}
          </div>

          {children && <div className="text-[13px] text-txt-soft">{children}</div>}

          {rodape && <div className="mt-6 flex items-center justify-end gap-2">{rodape}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
