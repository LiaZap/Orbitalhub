"use client";

import * as React from "react";
import { Check } from "lucide-react";

import { Botao } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { Trilha } from "@/lib/mocks/academy";
import { cn } from "@/lib/utils";

export interface ModalQuizProps {
  trilha: Trilha;
  /** Conclusao em andamento — trava o botao para nao emitir dois certificados. */
  salvando: boolean;
  onFechar: () => void;
  onConcluir: () => void;
}

/**
 * Quiz da trilha: uma pergunta, feedback na hora e conclusao com certificado.
 *
 * O quiz ENSINA, nao reprova: errar mostra a resposta certa em ambar (nao em
 * vermelho de erro) e o aluno segue para a conclusao. So a alternativa escolhida
 * ganha cor — verde se acertou, vermelho se nao.
 */
export function ModalQuiz({ trilha, salvando, onFechar, onConcluir }: ModalQuizProps) {
  const { quiz } = trilha;
  const [escolha, setEscolha] = React.useState<number | null>(null);

  const acertou = escolha === quiz.correta;
  const respondeu = escolha !== null;

  return (
    <Modal
      aberto
      onFechar={onFechar}
      titulo={`Quiz · ${trilha.titulo}`}
      descricao="Pergunta 1 de 1"
      className="max-w-[460px]"
      rodape={
        <Botao
          variante="sucesso"
          onClick={onConcluir}
          disabled={!respondeu || salvando}
          className="w-full"
        >
          {salvando ? "Emitindo certificado..." : "Concluir trilha"}
        </Botao>
      }
    >
      <fieldset>
        <legend
          id="quiz-pergunta"
          className="mb-3.5 text-[14px] leading-[1.5] font-semibold text-txt-primary"
        >
          {quiz.pergunta}
        </legend>

        {/* Escolha UNICA: semantica de radio (nao de botao de alternar), senao o
            leitor de tela anuncia 3 alternativas independentes. */}
        <div className="flex flex-col gap-2" role="radiogroup" aria-labelledby="quiz-pergunta">
          {quiz.opcoes.map((opcao) => {
            const escolhida = escolha === opcao.id;
            const certa = opcao.id === quiz.correta;

            return (
              <button
                key={opcao.id}
                type="button"
                role="radio"
                aria-checked={escolhida}
                onClick={() => setEscolha(opcao.id)}
                className={cn(
                  "cursor-pointer rounded-controle border px-3.5 py-3 text-left text-[13px] leading-[1.4] text-txt-primary transition-colors duration-150 ease-out",
                  !escolhida && "border-borda-2 bg-deep hover:border-borda-4",
                  escolhida && certa && "border-sucesso bg-sucesso/12",
                  escolhida && !certa && "border-erro bg-erro/10",
                )}
              >
                {opcao.texto}
              </button>
            );
          })}
        </div>
      </fieldset>

      {respondeu && (
        <p
          role="status"
          className={cn(
            "mt-3 flex items-start gap-2 rounded-controle border px-3.5 py-2.5 text-[12.5px] leading-[1.5]",
            acertou
              ? "border-sucesso/35 bg-sucesso/8 text-sucesso"
              : "border-atencao/35 bg-atencao/8 text-atencao",
          )}
        >
          {acertou && (
            <Check className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          )}
          {acertou ? quiz.acerto : quiz.erro}
        </p>
      )}
    </Modal>
  );
}
