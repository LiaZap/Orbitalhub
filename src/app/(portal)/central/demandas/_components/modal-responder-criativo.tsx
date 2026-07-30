"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { Campo, Input, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { Demanda } from "@/lib/mocks/central";

export interface ModalResponderCriativoProps {
  /** Ticket de criativo em resposta; `null` mantem o modal fechado. */
  demanda: Demanda | null;
  onFechar: () => void;
  onEnviar: (demanda: Demanda) => void;
}

/**
 * Modal pre-preenchido para o time Orbital devolver o criativo ao cliente.
 * A mensagem ja vem escrita com o contexto do ticket — a Equipe so revisa,
 * cola o link do arquivo e envia. Fecha o ciclo agencia -> cliente.
 */
export function ModalResponderCriativo({
  demanda,
  onFechar,
  onEnviar,
}: ModalResponderCriativoProps) {
  const [mensagem, setMensagem] = React.useState("");
  const [link, setLink] = React.useState("");

  // Reescreve a resposta com o contexto do ticket sempre que um novo abre.
  React.useEffect(() => {
    if (demanda) {
      setMensagem(
        `Olá! Segue o criativo de "${demanda.titulo}". Qualquer ajuste, é só avisar. 🎨`,
      );
      setLink("");
    }
  }, [demanda]);

  if (!demanda) return null;

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo="Responder com criativo"
      descricao={`${demanda.conta} · ${demanda.titulo}`}
      rodape={
        <>
          <Botao variante="fantasma" tamanho="sm" onClick={onFechar}>
            Cancelar
          </Botao>
          <Botao
            variante="sucesso"
            tamanho="sm"
            onClick={() => onEnviar(demanda)}
            disabled={!mensagem.trim()}
          >
            Enviar criativo
          </Botao>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Campo label="Link do arquivo (Drive, Figma…)">
          <Input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://…"
          />
        </Campo>
        <Campo label="Mensagem para o cliente">
          <Textarea
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            rows={4}
          />
        </Campo>
      </div>
    </Modal>
  );
}
