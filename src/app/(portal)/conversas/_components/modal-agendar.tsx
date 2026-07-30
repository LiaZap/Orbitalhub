"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { Campo, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { cabeNaGrade, ULTIMA_HORA, validarQuando } from "@/lib/mocks/agenda";
import type { Conversa } from "@/lib/mocks/conversas";

interface ModalAgendarProps {
  aberto: boolean;
  conversa: Conversa;
  onFechar: () => void;
  onAgendar: (titulo: string, dia: number, inicio: number, lembrete: boolean) => void;
}

/** Compromisso do chat dura 30 min (o modal não pergunta duração). */
const DURACAO_H = 0.5;

/**
 * "+ Agendar" a partir do chat: ja vincula o contato e grava em `contas_agenda`.
 * Data ESTRUTURADA (dd/mm/aaaa hh:mm), a mesma validação da tela de Agenda —
 * assim o compromisso aparece na grade. Regra de negocio (docs/regras-negocio.md,
 * secao 6): o modal SEMPRE pergunta o lembrete, "1 hora antes, por WhatsApp" já marcado.
 */
export function ModalAgendar({ aberto, conversa, onFechar, onAgendar }: ModalAgendarProps) {
  const [titulo, setTitulo] = React.useState("");
  const [quando, setQuando] = React.useState("14/07/2026 10:00");
  const [lembrete, setLembrete] = React.useState(true);
  const [erro, setErro] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!aberto) return;
    setTitulo(`Follow-up · ${conversa.nome}`);
    setQuando("14/07/2026 10:00");
    setLembrete(true);
    setErro(null);
  }, [aberto, conversa.nome]);

  function confirmar() {
    if (titulo.trim() === "") {
      setErro("Preencha o título do compromisso.");
      return;
    }
    const agendado = validarQuando(quando);
    if (!agendado || !cabeNaGrade(agendado.inicio, DURACAO_H)) {
      setErro(`Use dd/mm/aaaa hh:mm, na semana de 13 a 19 de julho de 2026, entre 8h e ${ULTIMA_HORA}h.`);
      return;
    }
    onAgendar(titulo.trim(), agendado.dia, agendado.inicio, lembrete);
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo="Novo compromisso"
      descricao={`Vinculado a ${conversa.nome} · ${conversa.telefone}`}
      className="max-w-[460px]"
      rodape={
        <>
          <Botao variante="fantasma" onClick={onFechar}>
            Cancelar
          </Botao>
          <Botao onClick={confirmar}>Agendar compromisso</Botao>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Campo label="Título">
          <Input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex.: Ligação sobre a proposta"
          />
        </Campo>

        <Campo label="Data e hora" erro={erro ?? undefined}>
          <Input
            value={quando}
            onChange={(e) => setQuando(e.target.value)}
            placeholder="dd/mm/aaaa hh:mm"
            inputMode="numeric"
            className="tabular"
          />
        </Campo>

        <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-txt-soft">
          <input
            type="checkbox"
            checked={lembrete}
            onChange={(e) => setLembrete(e.target.checked)}
            className="size-4 cursor-pointer accent-primario"
          />
          Enviar lembrete 1 hora antes, por WhatsApp
        </label>
      </div>
    </Modal>
  );
}
