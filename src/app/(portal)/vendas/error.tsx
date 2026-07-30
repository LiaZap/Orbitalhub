"use client";

import { TriangleAlert } from "lucide-react";

import { Botao } from "@/components/ui/button";

/** Estado de ERRO da rota. Copy sem jargao: quem le e o dono da loja. */
export default function VendasErro({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 px-8 py-7 text-center">
      <TriangleAlert className="size-8 text-erro" strokeWidth={1.5} aria-hidden="true" />

      <div className="space-y-1.5">
        <h1 className="font-display text-[22px] font-bold text-txt-primary">
          Não conseguimos falar com as suas lojas
        </h1>
        <p className="max-w-md text-[13px] text-txt-muted">
          Nada foi perdido: nenhum pedido ou estoque foi alterado. Isso costuma ser uma
          instabilidade do marketplace. Tente abrir de novo em instantes.
        </p>
      </div>

      <Botao onClick={reset}>Tentar de novo</Botao>
    </div>
  );
}
