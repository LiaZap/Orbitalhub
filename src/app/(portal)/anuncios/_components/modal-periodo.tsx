"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { Campo, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { erroDoPeriodo, PRESETS_PERIODO } from "@/lib/mocks/anuncios";
import { Chip } from "./filtros-anuncios";

export interface ModalPeriodoProps {
  aberto: boolean;
  onFechar: () => void;
  de: string;
  ate: string;
  aoAplicar: (de: string, ate: string) => void;
}

/**
 * Periodo personalizado (date-range) — 3 atalhos + as datas de e ate.
 * A data e validada NA FRONTEIRA (formato, existencia e ordem) antes de aplicar:
 * 31/02 nao passa, e "de" depois de "ate" tambem nao.
 */
export function ModalPeriodo({ aberto, onFechar, de, ate, aoAplicar }: ModalPeriodoProps) {
  const [inicio, setInicio] = React.useState(de);
  const [fim, setFim] = React.useState(ate);
  const [erro, setErro] = React.useState<string | null>(null);

  function aplicar() {
    const problema = erroDoPeriodo(inicio, fim);
    if (problema) {
      setErro(problema);
      return;
    }
    setErro(null);
    aoAplicar(inicio.trim(), fim.trim());
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo="Período personalizado"
      descricao="Escolha um atalho ou digite as datas que quer analisar."
      className="max-w-[400px]"
      rodape={
        <Botao onClick={aplicar} className="w-full">
          Aplicar período
        </Botao>
      }
    >
      <div className="mb-3.5 flex flex-wrap gap-1.5">
        {PRESETS_PERIODO.map((preset) => (
          <Chip
            key={preset.rotulo}
            rotulo={preset.rotulo}
            ativo={inicio === preset.de && fim === preset.ate}
            onClick={() => {
              setInicio(preset.de);
              setFim(preset.ate);
              setErro(null);
            }}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Campo label="De">
          <Input
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
            placeholder="01/07/2026"
            inputMode="numeric"
            className="tabular"
          />
        </Campo>

        <Campo label="Até">
          <Input
            value={fim}
            onChange={(e) => setFim(e.target.value)}
            placeholder="13/07/2026"
            inputMode="numeric"
            className="tabular"
          />
        </Campo>
      </div>

      {/* Mensagem em largura cheia (nao cabe embaixo de um campo de meia coluna).
          role="alert" faz o leitor de tela anunciar assim que a validacao falha. */}
      {erro && (
        <p role="alert" className="mt-2 text-[11.5px] text-erro">
          {erro}
        </p>
      )}
    </Modal>
  );
}
