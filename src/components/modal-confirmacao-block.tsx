"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";

/**
 * ModalConfirmacaoBlock — acoes criticas/irreversiveis (docs/components.md).
 *
 * - BLOQUEIA o botao de confirmar por 3s (evita clique reflexo)
 * - NAO fecha por ESC nem por clique fora
 * - Acao destrutiva exige DIGITAR O NOME do registro
 * - Mostra o resumo do que vai acontecer
 */
const BLOQUEIO_MS = 3000;

interface Base {
  aberto: boolean;
  titulo: string;
  mensagem: string;
  onConfirmar: () => void | Promise<void>;
  onCancelar: () => void;
  carregando?: boolean;
  /** Texto do botao. Sempre um VERBO de acao. */
  rotuloConfirmar?: string;
}

/**
 * O tipo AMARRA a regra: acao destrutiva OBRIGA `nomeParaConfirmar`.
 * Nao da para esquecer a confirmacao por digitacao — o TypeScript barra.
 */
export type ModalConfirmacaoBlockProps = Base &
  (
    | { destrutivo: true; nomeParaConfirmar: string }
    | { destrutivo?: false; nomeParaConfirmar?: never }
  );

export function ModalConfirmacaoBlock({
  aberto,
  titulo,
  mensagem,
  onConfirmar,
  onCancelar,
  carregando = false,
  destrutivo = false,
  nomeParaConfirmar,
  rotuloConfirmar = "Confirmar",
}: ModalConfirmacaoBlockProps) {
  const [segundos, setSegundos] = React.useState(BLOQUEIO_MS / 1000);
  const [digitado, setDigitado] = React.useState("");

  // Reinicia a contagem a cada abertura.
  React.useEffect(() => {
    if (!aberto) return;
    setSegundos(BLOQUEIO_MS / 1000);
    setDigitado("");

    const intervalo = window.setInterval(() => {
      setSegundos((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);

    return () => window.clearInterval(intervalo);
  }, [aberto]);

  const bloqueado = segundos > 0;
  const nomeConfere = !nomeParaConfirmar || digitado.trim() === nomeParaConfirmar;
  const podeConfirmar = !bloqueado && nomeConfere && !carregando;

  return (
    <Modal
      aberto={aberto}
      onFechar={onCancelar}
      titulo={titulo}
      travado
      rodape={
        <>
          <Botao variante="fantasma" onClick={onCancelar} disabled={carregando}>
            Cancelar
          </Botao>
          <Botao
            variante={destrutivo ? "destrutivo" : "primario"}
            onClick={() => void onConfirmar()}
            disabled={!podeConfirmar}
          >
            {carregando
              ? "Processando…"
              : bloqueado
                ? `Aguarde ${segundos}s`
                : rotuloConfirmar}
          </Botao>
        </>
      }
    >
      <p className="text-txt-soft">{mensagem}</p>

      {nomeParaConfirmar && (
        <div className="mt-4">
          <Label htmlFor="confirmacao-nome">
            Para confirmar, digite{" "}
            <span className="font-semibold text-txt-primary">{nomeParaConfirmar}</span>
          </Label>
          <Input
            id="confirmacao-nome"
            value={digitado}
            onChange={(e) => setDigitado(e.target.value)}
            placeholder={nomeParaConfirmar}
            autoComplete="off"
          />
        </div>
      )}
    </Modal>
  );
}
