"use client";

import { TriangleAlert } from "lucide-react";

import { Botao } from "@/components/ui/button";

/** Estado de ERRO da rota. Copy sem jargao: o usuario e leigo. */
export default function ConversasErro({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 px-8 py-7 text-center">
      <TriangleAlert className="size-8 text-erro" strokeWidth={1.5} aria-hidden="true" />

      <div className="space-y-1.5">
        <h1 className="font-display text-[22px] font-bold text-txt-primary">
          Não conseguimos abrir as conversas
        </h1>
        <p className="max-w-md text-[13px] text-txt-muted">
          A conexão com o WhatsApp da loja pode ter caído. Nenhuma mensagem foi perdida —
          tente novamente.
        </p>
      </div>

      <Botao onClick={reset}>Tentar de novo</Botao>
    </div>
  );
}
