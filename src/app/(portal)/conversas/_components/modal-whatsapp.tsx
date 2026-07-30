"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface ModalWhatsappProps {
  aberto: boolean;
  conexao: { numero: string; conta: string; pareadoEm: string };
  onFechar: () => void;
}

/**
 * Status da sessao do WhatsApp + QR para parear outro numero.
 * O QR e decorativo (o pareamento real vem com a WhatsApp API): as celulas sao
 * derivadas da semente, entao servidor e cliente desenham o MESMO desenho.
 */
export function ModalWhatsapp({ aberto, conexao, onFechar }: ModalWhatsappProps) {
  const { toast } = useToast();
  const [semente, setSemente] = React.useState(7);

  function gerarNovo() {
    setSemente((s) => s + 1);
    toast("Novo QR Code gerado · válido por 60 segundos", "primario");
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo="Conexão do WhatsApp"
      descricao="O número da loja está conectado ao Hub. Todas as conversas chegam aqui."
      className="max-w-[640px]"
    >
      <div className="grid grid-cols-[200px_1fr] items-start gap-6">
        <div
          aria-hidden="true"
          className="grid aspect-square grid-cols-7 grid-rows-7 gap-[3px] rounded-card bg-sobre-solido p-3.5"
        >
          {celulasQr(semente).map((ligada, i) => (
            <span
              key={i}
              className={cn("block rounded-[2px]", ligada ? "bg-primario" : "bg-transparent")}
            />
          ))}
        </div>

        <div>
          <div className="mb-3.5 flex items-center gap-2 rounded-[10px] border border-sucesso/35 bg-sucesso/8 px-3.5 py-2.5">
            <span aria-hidden="true" className="size-2.5 shrink-0 rounded-pill bg-sucesso" />
            <div>
              <p className="text-[13px] font-semibold text-sucesso">Sessão ativa</p>
              <p className="text-[11.5px] text-txt-muted">
                {conexao.numero} · {conexao.conta} · pareado em {conexao.pareadoEm}
              </p>
            </div>
          </div>

          <p className="text-[12.5px] leading-[1.65] text-txt-soft">
            Para conectar outro número:
            <br />
            1. Abra o WhatsApp no celular da empresa
            <br />
            2. Toque em <b className="font-semibold text-txt-primary">Aparelhos conectados →
            Conectar aparelho</b>
            <br />
            3. Aponte a câmera para o QR Code ao lado
          </p>

          <Botao variante="secundario" tamanho="sm" className="mt-4" onClick={gerarNovo}>
            Gerar novo QR Code
          </Botao>
        </div>
      </div>
    </Modal>
  );
}

/** 7x7 celulas: cantos fixos (como um QR de verdade) + miolo derivado da semente. */
function celulasQr(semente: number): boolean[] {
  return Array.from({ length: 49 }, (_, i) => {
    const linha = Math.floor(i / 7);
    const coluna = i % 7;
    const canto =
      (linha < 3 && coluna < 3) || (linha < 3 && coluna > 3) || (linha > 3 && coluna < 3);

    if (canto) {
      return (
        linha % 6 === 0 || coluna % 6 === 0 || (linha % 6 !== 1 && coluna % 6 !== 1)
      );
    }
    return (i * semente * 2654435761) % 7 < 3;
  });
}
