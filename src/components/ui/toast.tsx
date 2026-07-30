"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Toast — canto superior direito, fundo `--bg-elevated`, dot colorido, 3.8s.
 * TODA acao dispara um toast (design-system.md secao 5).
 * Sombra permitida aqui (uma das duas excecoes da regra "sem sombras").
 */
export type TomToast = "primario" | "sucesso" | "atencao" | "erro";

interface Toast {
  id: number;
  texto: string;
  tom: TomToast;
}

const DURACAO_MS = 3800;

const DOT: Record<TomToast, string> = {
  primario: "bg-primario",
  sucesso: "bg-sucesso",
  atencao: "bg-atencao",
  erro: "bg-erro",
};

interface ContextoToast {
  /** `toast("Conversa atribuída a Maria", "sucesso")` */
  toast: (texto: string, tom?: TomToast) => void;
}

const Contexto = React.createContext<ContextoToast | null>(null);

export function useToast(): ContextoToast {
  const ctx = React.useContext(Contexto);
  if (!ctx) throw new Error("useToast precisa estar dentro de <ToastProvider>");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const proximoId = React.useRef(0);

  const toast = React.useCallback((texto: string, tom: TomToast = "primario") => {
    const id = proximoId.current++;
    setToasts((atuais) => [...atuais, { id, texto, tom }]);
    window.setTimeout(() => {
      setToasts((atuais) => atuais.filter((t) => t.id !== id));
    }, DURACAO_MS);
  }, []);

  const valor = React.useMemo(() => ({ toast }), [toast]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      <div
        className="pointer-events-none fixed top-4 right-4 z-100 flex flex-col items-end gap-2"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto flex max-w-[340px] items-center gap-2.5",
              "rounded-[10px] border border-borda-3 bg-elevated px-4 py-3",
              "animate-[rise_0.25s_ease-out_both] text-[12.5px] text-txt-primary",
            )}
            style={{ boxShadow: "var(--sombra-toast)" }}
          >
            <span className={cn("size-2 shrink-0 rounded-pill", DOT[t.tom])} />
            {t.texto}
          </div>
        ))}
      </div>
    </Contexto.Provider>
  );
}
