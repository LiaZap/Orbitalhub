"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Check, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { LabelCaps } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import {
  VERSAO_PADRAO,
  VERSOES,
  type ComentarioCriativo,
  type Criativo,
  type PinCriativo,
  type Versao,
} from "@/lib/mocks/criativos";
import { cn } from "@/lib/utils";
import { PreviewCriativo } from "./preview-criativo";
import { TOM_TIPO } from "./tipo-criativo";

/**
 * Modal de revisao (2 colunas): mockup do post + versoes, legenda e comentarios.
 *
 * RBAC (docs/rbac.md): o botao "Aprovar" so EXISTE para quem tem
 * `criativos:aprovar` — o Gestor ve tudo, comenta e solicita ajustes, mas nao
 * aprova. Quem decide e o pai, via temPermissao() sobre a sessao do contexto.
 *
 * Nao usa <Modal> porque este dialogo e full-bleed em 2 colunas (o painel do
 * post encosta na borda). Continua sobre Radix Dialog: focus trap, ESC e a11y.
 */
export interface ModalRevisaoProps {
  criativo: Criativo;
  pins: readonly PinCriativo[];
  comentarios: readonly ComentarioCriativo[];
  podeAprovar: boolean;
  contaNome: string;
  contaMonograma: string;
  onFechar: () => void;
  onFixarPin: (x: number, y: number, texto: string) => void;
  onAprovar: () => void;
  onSolicitarAjustes: (texto: string) => void;
}

const AVATAR: Record<ComentarioCriativo["tom"], string> = {
  voce: "bg-primario/15 text-primario",
  orbital: "bg-ciano/15 text-ciano",
  sistema: "bg-sucesso/15 text-sucesso",
};

export function ModalRevisao({
  criativo,
  pins,
  comentarios,
  podeAprovar,
  contaNome,
  contaMonograma,
  onFechar,
  onFixarPin,
  onAprovar,
  onSolicitarAjustes,
}: ModalRevisaoProps) {
  const [versao, setVersao] = React.useState<Versao>(VERSAO_PADRAO);
  const [ajusteAberto, setAjusteAberto] = React.useState(false);
  const [textoAjuste, setTextoAjuste] = React.useState("");
  const [erroAjuste, setErroAjuste] = React.useState<string>();

  /** 1o clique abre o campo; o 2o envia. Texto e OBRIGATORIO. */
  function pedirAjustes() {
    if (!ajusteAberto) {
      setAjusteAberto(true);
      return;
    }
    if (!textoAjuste.trim()) {
      setErroAjuste("Escreva o que precisa mudar — o time Orbital só consegue ajustar com isso.");
      return;
    }
    onSolicitarAjustes(textoAjuste.trim());
  }

  return (
    <Dialog.Root open onOpenChange={(aberto) => !aberto && onFechar()}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="fixed inset-0 z-50 backdrop-blur-[4px]"
          style={{ background: "var(--overlay-modal)" }}
        />
        <Dialog.Content
          className={cn(
            "fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
            "grid h-[min(720px,92vh)] w-[min(1060px,96vw)] grid-cols-1 md:grid-cols-[1.15fr_1fr]",
            "overflow-hidden rounded-modal border border-borda-2 bg-surface",
            "motion-safe:animate-[rise_0.2s_ease-out_both]",
          )}
        >
          <Dialog.Close
            aria-label="Fechar revisão"
            className="absolute top-3.5 right-3.5 z-20 flex size-[30px] cursor-pointer items-center justify-center rounded-controle border border-borda-2 bg-elevated text-txt-muted transition-colors duration-150 hover:text-txt-primary"
          >
            <X className="size-4" strokeWidth={1.5} />
          </Dialog.Close>

          <PreviewCriativo
            criativo={criativo}
            pins={pins}
            contaNome={contaNome}
            contaMonograma={contaMonograma}
            onFixarPin={onFixarPin}
          />

          <div className="flex min-h-0 flex-col">
            <div className="flex-1 overflow-y-auto px-5 pt-5">
              <div className="flex items-center gap-2.5 pr-9">
                <Dialog.Title className="flex-1 font-display text-[20px] font-bold text-txt-primary">
                  {criativo.titulo}
                </Dialog.Title>
                <Badge tom={TOM_TIPO[criativo.tipo]}>{criativo.tipo}</Badge>
              </div>

              <Dialog.Description className="mt-1 text-[12px] text-txt-muted">
                Prazo {criativo.prazo} · Campanha {criativo.campanha}
              </Dialog.Description>

              <div className="mt-3.5 flex gap-1.5" role="group" aria-label="Versões da peça">
                {VERSOES.map((v) => (
                  <Botao
                    key={v}
                    variante="secundario"
                    tamanho="sm"
                    aria-pressed={versao === v}
                    onClick={() => setVersao(v)}
                    className={cn(
                      "font-semibold",
                      versao === v
                        ? "border-primario/60 bg-primario/15 text-violet-soft"
                        : "text-txt-muted",
                    )}
                  >
                    {v}
                  </Botao>
                ))}
              </div>

              <section className="mt-4">
                <LabelCaps className="mb-2 block">Legenda do anúncio</LabelCaps>
                <p className="rounded-controle border border-borda bg-deep p-3 text-[13px] leading-relaxed text-txt-soft">
                  {criativo.legenda}
                </p>
              </section>

              <section className="mt-4.5 pb-4">
                <LabelCaps className="mb-2.5 block">Comentários</LabelCaps>

                {comentarios.length === 0 ? (
                  <p className="text-[12.5px] text-txt-faint">
                    Nenhum comentário ainda. Clique na imagem para marcar um ponto.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-3">
                    {comentarios.map((c) => (
                      <li key={c.id} className="flex gap-2.5">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-7 shrink-0 items-center justify-center rounded-pill text-[10px] font-semibold",
                            AVATAR[c.tom],
                          )}
                        >
                          {c.iniciais}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="flex items-baseline gap-2">
                            <span className="text-[12.5px] font-semibold text-txt-primary">
                              {c.autor}
                            </span>
                            <span className="text-[10.5px] text-txt-muted">{c.quando}</span>
                          </p>
                          <p className="mt-0.5 text-[12.5px] leading-normal text-txt-soft">
                            {c.pin && (
                              <span className="mr-1.5 inline-flex size-4 items-center justify-center rounded-pill bg-primario align-middle text-[9.5px] font-bold text-sobre-solido">
                                {c.pin}
                              </span>
                            )}
                            {c.texto}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <div className="shrink-0 border-t border-borda p-4">
              {ajusteAberto && (
                <div className="mb-2.5">
                  <Textarea
                    autoFocus
                    value={textoAjuste}
                    aria-label="Ajustes que você precisa"
                    aria-invalid={Boolean(erroAjuste)}
                    placeholder="Descreva os ajustes que você precisa (obrigatório)…"
                    onChange={(e) => {
                      setTextoAjuste(e.target.value);
                      setErroAjuste(undefined);
                    }}
                    className="min-h-16 border-atencao/50 focus:border-atencao"
                  />
                  {erroAjuste && (
                    <p role="alert" className="mt-1 text-[11.5px] text-erro">
                      {erroAjuste}
                    </p>
                  )}
                </div>
              )}

              <div className="flex gap-2.5">
                {podeAprovar && (
                  <Botao variante="sucesso" tamanho="lg" onClick={onAprovar} className="flex-[1.3]">
                    <Check strokeWidth={2} aria-hidden="true" />
                    Aprovar
                  </Botao>
                )}
                <Botao
                  variante="secundario"
                  tamanho="lg"
                  onClick={pedirAjustes}
                  className="flex-1 border-atencao text-atencao hover:border-atencao hover:bg-atencao/10 hover:text-atencao"
                >
                  {ajusteAberto ? "Enviar solicitação" : "Solicitar ajustes"}
                </Botao>
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
