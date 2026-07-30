"use client";

import * as React from "react";
import { Heart, Info, MessageCircle, Send } from "lucide-react";

import { Botao } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Criativo, PinCriativo } from "@/lib/mocks/criativos";
import { GRADIENTE_TIPO, IconeTipo } from "./tipo-criativo";

/**
 * Mockup de celular com o post do Instagram. Clicar na imagem abre o rascunho
 * de PIN (estilo Figma): comentario ancorado no ponto exato, numerado.
 *
 * A marca do post e a do CLIENTE (white-label): nome e monograma vem do tenant.
 */
export interface PreviewCriativoProps {
  criativo: Criativo;
  pins: readonly PinCriativo[];
  contaNome: string;
  contaMonograma: string;
  onFixarPin: (x: number, y: number, texto: string) => void;
}

interface Rascunho {
  x: number;
  y: number;
}

export function PreviewCriativo({
  criativo,
  pins,
  contaNome,
  contaMonograma,
  onFixarPin,
}: PreviewCriativoProps) {
  const [rascunho, setRascunho] = React.useState<Rascunho | null>(null);
  const [texto, setTexto] = React.useState("");

  const perfil = contaNome.toLowerCase().replace(/[^a-z0-9]/g, "");

  function abrirRascunho(e: React.MouseEvent<HTMLDivElement>) {
    const area = e.currentTarget.getBoundingClientRect();
    setRascunho({
      x: Number((((e.clientX - area.left) / area.width) * 100).toFixed(1)),
      y: Number((((e.clientY - area.top) / area.height) * 100).toFixed(1)),
    });
    setTexto("");
  }

  function salvar() {
    if (!rascunho || !texto.trim()) return;
    onFixarPin(rascunho.x, rascunho.y, texto.trim());
    setRascunho(null);
    setTexto("");
  }

  return (
    <div className="flex min-h-0 flex-col items-center justify-center gap-3 bg-deep p-6">
      <div className="w-[280px] overflow-hidden rounded-frame border border-borda-3 bg-deep">
        <header className="flex items-center gap-2 px-3 py-2.5">
          <span
            className="flex size-[26px] items-center justify-center rounded-pill font-display text-[9px] font-bold text-sobre-solido"
            style={{ background: "var(--gradiente-marca)" }}
          >
            {contaMonograma}
          </span>
          <span className="text-[11.5px] font-semibold text-txt-primary">{perfil}</span>
          <span aria-hidden="true" className="ml-auto text-[12px] tracking-[2px] text-txt-muted">
            ···
          </span>
        </header>

        {/* Area clicavel: cada clique ancora um comentario no ponto. */}
        <div
          onClick={abrirRascunho}
          role="presentation"
          className="relative flex aspect-[4/5] cursor-crosshair items-center justify-center"
          style={{ background: GRADIENTE_TIPO[criativo.tipo] }}
        >
          <IconeTipo tipo={criativo.tipo} className="size-11 text-sobre-solido/50" />

          {pins.map((pin) => (
            <span
              key={pin.n}
              title={pin.texto}
              className="tabular absolute flex size-[22px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill border-2 border-txt-primary bg-primario text-[11px] font-bold text-sobre-solido"
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            >
              {pin.n}
            </span>
          ))}

          {rascunho && (
            <div
              onClick={(e) => e.stopPropagation()}
              role="presentation"
              className="absolute z-10 flex w-[210px] translate-x-[-8px] translate-y-[10px] gap-1.5 rounded-[10px] border border-primario/60 bg-elevated p-2"
              // Sombra permitida aqui: o popover de pin e a 2a excecao do design system.
              style={{ left: `${rascunho.x}%`, top: `${rascunho.y}%`, boxShadow: "var(--sombra-toast)" }}
            >
              <Input
                autoFocus
                value={texto}
                aria-label="Comentário neste ponto do criativo"
                placeholder="Comentário neste ponto…"
                onChange={(e) => setTexto(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") salvar();
                  if (e.key === "Escape") setRascunho(null);
                }}
                className="h-7 border-none bg-transparent px-1 text-[12px]"
              />
              <Botao tamanho="sm" onClick={salvar} disabled={!texto.trim()} className="h-7 px-2.5">
                Fixar
              </Botao>
            </div>
          )}
        </div>

        <div className="flex gap-3 px-3 py-2.5 text-txt-muted" aria-hidden="true">
          <Heart className="size-[18px]" strokeWidth={1.5} />
          <MessageCircle className="size-[18px]" strokeWidth={1.5} />
          <Send className="size-[18px]" strokeWidth={1.5} />
        </div>

        <p className="px-3 pb-3.5 text-[11px] leading-relaxed text-txt-muted">
          <b className="font-semibold text-txt-primary">{perfil}</b> {criativo.legenda.slice(0, 92)}…
        </p>
      </div>

      <p className="flex items-center gap-1.5 text-[11.5px] text-txt-muted">
        <Info className="size-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
        Clique na imagem para deixar um comentário no ponto
      </p>
    </div>
  );
}
