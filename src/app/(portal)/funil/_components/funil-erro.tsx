"use client";

import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";

import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

/** Estado de ERRO — a leitura do funil falhou. Sempre com uma saida. */
export function FunilErro() {
  const router = useRouter();
  const { toast } = useToast();

  function tentarDeNovo() {
    toast("Buscando o funil de novo…", "primario");
    router.refresh();
  }

  return (
    <div className="mx-auto flex w-full max-w-[520px] flex-col items-center gap-5 px-8 py-20 text-center">
      <AnelOrbital tamanho={64}>
        <span className="text-[22px]" aria-hidden="true">
          📡
        </span>
      </AnelOrbital>

      <div className="space-y-1.5">
        <h1 className="font-display text-[22px] font-bold text-txt-primary">
          Perdemos o sinal do seu funil
        </h1>
        <p className="text-[13px] text-txt-muted">
          Não conseguimos carregar as oportunidades agora. Nada foi perdido — é só tentar
          outra vez.
        </p>
      </div>

      <Botao onClick={tentarDeNovo}>
        <RotateCw strokeWidth={1.5} aria-hidden="true" />
        Tentar de novo
      </Botao>
    </div>
  );
}
