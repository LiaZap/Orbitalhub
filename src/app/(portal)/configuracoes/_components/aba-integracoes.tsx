"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { Botao } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  rotuloBotao,
  rotuloStatus,
  type Integracao,
} from "@/lib/mocks/configuracoes";
import { cn } from "@/lib/utils";
import { ModalConectar } from "./modal-conectar";
import { ModalWhatsApp } from "./modal-whatsapp";

export interface AbaIntegracoesProps {
  integracoesIniciais: readonly Integracao[];
}

/** Cinza = nao conectado · verde = tudo certo · vermelho = precisa de atencao. */
const COR_DO_STATUS = {
  conectado: "text-sucesso",
  erro: "text-erro",
  desconectado: "text-txt-muted",
} as const;

/**
 * Galeria de integracoes. Tudo MOCKADO por tras do contrato ServicoIntegracoes —
 * a implementacao real (WhatsApp API, Meta Ads, Bling, marketplaces) cumpre a
 * mesma assinatura e esta tela nao muda (docs/regras-negocio.md secao 10).
 */
export function AbaIntegracoes({ integracoesIniciais }: AbaIntegracoesProps) {
  const { toast } = useToast();

  const [integracoes, setIntegracoes] =
    React.useState<readonly Integracao[]>(integracoesIniciais);
  const [conectando, setConectando] = React.useState<Integracao | null>(null);

  function abrir(integracao: Integracao) {
    // Conectado por QR (WhatsApp): "Gerenciar" reabre o pareamento — reparear
    // quando o aparelho desconecta e uma acao real do dia a dia.
    if (integracao.status === "conectado" && integracao.autenticacao !== "qr") {
      toast(
        `${integracao.nome} · sincronizou ${integracao.sincronizacao}. Tudo em dia.`,
        "primario",
      );
      return;
    }
    setConectando(integracao);
  }

  function conectada(id: string) {
    setIntegracoes((atuais) =>
      atuais.map((item) =>
        item.id === id
          ? { ...item, status: "conectado" as const, sincronizacao: "agora" }
          : item,
      ),
    );
    const nome = integracoes.find((i) => i.id === id)?.nome ?? "Integração";
    setConectando(null);
    toast(`${nome} conectado · a primeira sincronização leva alguns minutos`, "sucesso");
  }

  if (integracoes.length === 0) {
    return (
      <div className="rounded-card border border-borda bg-surface p-8 text-center text-[13px] text-txt-muted">
        Nenhuma integração disponível para esta conta ainda.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5">
        {integracoes.map((integracao, i) => (
          <div
            key={integracao.id}
            className="flex flex-col gap-2.5 rounded-card border border-borda bg-surface p-4.5 motion-safe:animate-rise"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex size-[38px] shrink-0 items-center justify-center rounded-[10px] text-[12px] font-bold"
                style={{
                  background: `color-mix(in srgb, ${integracao.cor} 12%, transparent)`,
                  color: integracao.cor,
                }}
              >
                {integracao.sigla}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-semibold text-txt-primary">
                  {integracao.nome}
                </p>
                <p className="text-[11px] leading-snug text-txt-muted">
                  {integracao.descricao}
                </p>
              </div>
            </div>

            <div className="mt-auto flex items-center justify-between gap-2 pt-1">
              <span
                className={cn(
                  "text-[11px] font-medium",
                  COR_DO_STATUS[integracao.status],
                )}
              >
                {rotuloStatus(integracao)}
              </span>

              <Botao
                tamanho="sm"
                variante={
                  integracao.status === "conectado"
                    ? "secundario"
                    : integracao.status === "erro"
                      ? "destrutivo"
                      : "primario"
                }
                onClick={() => abrir(integracao)}
                aria-label={`${rotuloBotao(integracao.status)} ${integracao.nome}`}
              >
                {rotuloBotao(integracao.status)}
              </Botao>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            toast("Pedido enviado para a Orbital · respondemos em Processos", "primario")
          }
          className={cn(
            "flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2",
            "rounded-card border border-dashed border-borda-4 p-4.5 text-center",
            "text-txt-muted transition-colors duration-150 ease-out hover:border-primario/50",
            "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
          )}
        >
          <Plus className="size-5" strokeWidth={1.5} aria-hidden="true" />
          <span className="text-[12.5px]">Solicitar nova integração</span>
        </button>
      </div>

      {conectando &&
        (conectando.id === "whatsapp" ? (
          <ModalWhatsApp
            aberto
            onFechar={() => setConectando(null)}
            aoConectar={conectada}
          />
        ) : (
          <ModalConectar
            aberto
            integracao={conectando}
            onFechar={() => setConectando(null)}
            aoConectar={conectada}
          />
        ))}
    </>
  );
}
