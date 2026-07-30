"use client";

import { TriangleAlert } from "lucide-react";

import { Botao } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

/** Estado de ERRO da rota. Copy sem jargao: o usuario e leigo. */
export default function EquipeErro({ reset }: { error: Error; reset: () => void }) {
  const { toast } = useToast();

  /** Toda acao avisa o que esta acontecendo — inclusive a de tentar de novo. */
  function tentarDeNovo() {
    toast("Buscando os números do time de novo…", "primario");
    reset();
  }

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 px-8 py-7 text-center">
      <TriangleAlert className="size-8 text-erro" strokeWidth={1.5} aria-hidden="true" />

      <div className="space-y-1.5">
        <h1 className="font-display text-[22px] font-bold text-txt-primary">
          Não conseguimos carregar o desempenho do time
        </h1>
        <p className="max-w-md text-[13px] text-txt-muted">
          Os números do seu time estão a salvo — só não chegaram até aqui agora. Tente de
          novo em instantes.
        </p>
      </div>

      <Botao onClick={tentarDeNovo}>Tentar de novo</Botao>
    </div>
  );
}
