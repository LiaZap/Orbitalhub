"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { LabelCaps } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { primeiroNome, type UsuarioConta } from "@/lib/mocks/configuracoes";
import { cn } from "@/lib/utils";

export interface ModalTransferenciaProps {
  aberto: boolean;
  /** Quem sera excluido. */
  usuario: UsuarioConta;
  /** Quem pode receber os registros (os outros usuarios ativos). */
  destinos: readonly UsuarioConta[];
  onFechar: () => void;
  /** Escolhido o destino, a tela abre a confirmacao destrutiva (block 3s). */
  aoEscolher: (destino: UsuarioConta) => void;
}

function chip(ativo: boolean): string {
  return cn(
    "cursor-pointer rounded-pill border px-3 py-1.5 text-[12px] font-medium",
    "transition-colors duration-150 ease-out",
    "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
    ativo
      ? "border-primario bg-primario/15 text-violet-soft"
      : "border-borda-2 text-txt-muted hover:border-borda-4 hover:text-txt-primary",
  );
}

/**
 * Passo 1 da exclusao: PARA QUEM vao as conversas e os compromissos.
 * Ninguem e excluido aqui — o passo 2 e o <ModalConfirmacaoBlock destrutivo>,
 * que bloqueia 3s e exige digitar o nome.
 */
export function ModalTransferencia({
  aberto,
  usuario,
  destinos,
  onFechar,
  aoEscolher,
}: ModalTransferenciaProps) {
  const [escolhido, setEscolhido] = React.useState<string>(destinos[0]?.id ?? "");

  const destino = destinos.find((d) => d.id === escolhido);

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo={`Excluir ${usuario.nome}`}
      descricao={`Antes de excluir, escolha quem assume as conversas e os compromissos de ${primeiroNome(
        usuario.nome,
      )}. Nada se perde.`}
      className="max-w-[420px]"
      rodape={
        <>
          <Botao variante="fantasma" onClick={onFechar}>
            Cancelar
          </Botao>
          <Botao
            variante="destrutivo"
            disabled={!destino}
            onClick={() => destino && aoEscolher(destino)}
          >
            Continuar
          </Botao>
        </>
      }
    >
      {destinos.length === 0 ? (
        <p className="text-txt-soft">
          Não há outro usuário ativo para receber os registros. Convide alguém ou reative um
          usuário suspenso antes de excluir {primeiroNome(usuario.nome)}.
        </p>
      ) : (
        <div role="group" aria-label="Transferir registros para">
          <LabelCaps className="mb-1.5 block">TRANSFERIR PARA</LabelCaps>
          <div className="flex flex-wrap gap-1.5">
            {destinos.map((pessoa) => (
              <button
                key={pessoa.id}
                type="button"
                onClick={() => setEscolhido(pessoa.id)}
                aria-pressed={escolhido === pessoa.id}
                className={chip(escolhido === pessoa.id)}
              >
                {primeiroNome(pessoa.nome)}
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}
