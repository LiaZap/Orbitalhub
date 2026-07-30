"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { Campo, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ATENDENTES, type Conversa } from "@/lib/mocks/conversas";

interface ModalAtribuirProps {
  aberto: boolean;
  conversa: Conversa;
  /** Nome do usuario logado, como aparece em `atribuidaA`. */
  eu: string;
  onFechar: () => void;
  onAtribuir: (atendente: string) => void;
}

/** "Atribuir a…" — escolhe o responsável pela conversa. */
export function ModalAtribuir({ aberto, conversa, eu, onFechar, onAtribuir }: ModalAtribuirProps) {
  const opcoes = React.useMemo(
    () => (ATENDENTES.includes(eu) ? [...ATENDENTES] : [eu, ...ATENDENTES]),
    [eu],
  );
  const [atendente, setAtendente] = React.useState(eu);

  // Reabriu o modal (ou trocou de conversa/persona): volta para "eu".
  React.useEffect(() => {
    if (aberto) setAtendente(eu);
  }, [aberto, eu, conversa.id]);

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo="Atribuir conversa"
      descricao={`Quem vai atender ${conversa.nome}? O nome aparece no topo do chat como "Atendido por".`}
      className="max-w-[420px]"
      rodape={
        <>
          <Botao variante="fantasma" onClick={onFechar}>
            Cancelar
          </Botao>
          <Botao onClick={() => onAtribuir(atendente)}>Atribuir conversa</Botao>
        </>
      }
    >
      <Campo label="Responsável pelo atendimento">
        <Select value={atendente} onChange={(e) => setAtendente(e.target.value)}>
          {opcoes.map((nome) => (
            <option key={nome} value={nome}>
              {nome === eu ? `${nome} (você)` : nome}
            </option>
          ))}
        </Select>
      </Campo>
    </Modal>
  );
}
