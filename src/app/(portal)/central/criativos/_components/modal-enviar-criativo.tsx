"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { Campo, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { CONTAS } from "@/lib/mocks/central";
import { USUARIOS } from "@/lib/mocks/contas";
import { TODAS_AS_CAMPANHAS, type TipoCriativo } from "@/lib/mocks/criativos";

/** Tipos de peca que a agencia produz (mesma lista do board do cliente). */
const TIPOS: readonly TipoCriativo[] = ["Imagem", "Vídeo", "Carrossel", "Story"];

/** Conta que recebe a peca e quem aprova — coerencia importada (nunca literal). */
const CONTA = CONTAS[0];
const DONO = USUARIOS.dono.nome;

export interface NovoCriativo {
  titulo: string;
  tipo: TipoCriativo;
  campanha: string;
  /** dd/mm — vazio = o board usa a data de hoje. */
  prazo: string;
  legenda: string;
}

export interface ModalEnviarCriativoProps {
  aberto: boolean;
  onFechar: () => void;
  /** Campanhas existentes (inclui "Todas as campanhas" na posicao 0). */
  campanhas: readonly string[];
  salvando: boolean;
  onEnviar: (dados: NovoCriativo) => void;
}

/**
 * "+ Enviar criativo para aprovacao" (prototipo: openSendCr).
 *
 * A agencia PRODUZ a peca aqui e a manda para a fila do cliente: o card nasce
 * em "Aguardando aprovacao" na conta do cliente, que aprova na tela dele. Por
 * isso o formulario pede um nome e uma legenda de verdade — mandar um card em
 * branco para o cliente aprovar nao faz sentido.
 */
export function ModalEnviarCriativo({
  aberto,
  onFechar,
  campanhas,
  salvando,
  onEnviar,
}: ModalEnviarCriativoProps) {
  const opcoesCampanha = campanhas.filter((c) => c !== TODAS_AS_CAMPANHAS);

  const [titulo, setTitulo] = React.useState("");
  const [tipo, setTipo] = React.useState<TipoCriativo>("Imagem");
  const [campanha, setCampanha] = React.useState("");
  const [prazo, setPrazo] = React.useState("");
  const [legenda, setLegenda] = React.useState("");
  const [erros, setErros] = React.useState<{ titulo?: string; legenda?: string }>({});

  // O Modal fica montado (Radix): ao reabrir, comeca limpo.
  React.useEffect(() => {
    if (!aberto) return;
    setTitulo("");
    setTipo("Imagem");
    setCampanha(campanhas.find((c) => c !== TODAS_AS_CAMPANHAS) ?? "");
    setPrazo("");
    setLegenda("");
    setErros({});
  }, [aberto, campanhas]);

  function enviar() {
    const proximo: typeof erros = {};
    if (!titulo.trim()) proximo.titulo = "Dê um nome para a peça.";
    if (!legenda.trim()) proximo.legenda = "Escreva a legenda que vai no post.";
    setErros(proximo);
    if (proximo.titulo || proximo.legenda) return;

    onEnviar({
      titulo: titulo.trim(),
      tipo,
      campanha,
      prazo: prazo.trim(),
      legenda: legenda.trim(),
    });
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo="Enviar criativo para aprovação"
      descricao="A peça cai em Aguardando aprovação na conta do cliente, que aprova na tela dele."
      rodape={
        <>
          <Botao variante="secundario" onClick={onFechar} disabled={salvando}>
            Cancelar
          </Botao>
          <Botao onClick={enviar} disabled={salvando}>
            {salvando ? "Enviando…" : "Enviar para aprovação"}
          </Botao>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Prototipo: bloco CONTA read-only + "Joao sera notificado por WhatsApp". */}
        <div>
          <span className="mb-1.5 block text-[12px] font-medium text-txt-muted">Conta</span>
          <div className="flex items-center gap-2.5 rounded-controle border border-borda-2 bg-deep px-3 py-2.5">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-bubble-out text-[9px] font-semibold text-violet-soft">
              {CONTA?.iniciais}
            </span>
            <span className="text-[13px] font-medium text-txt-primary">{CONTA?.nome}</span>
            <span className="ml-auto text-[11px] text-sucesso">
              {DONO} será notificado por WhatsApp
            </span>
          </div>
        </div>

        <Campo label="Título da peça" erro={erros.titulo}>
          <Input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex.: Story · Dia dos Pais"
          />
        </Campo>

        <div className="flex flex-col gap-4 sm:flex-row">
          <Campo label="Tipo">
            <Select value={tipo} onChange={(e) => setTipo(e.target.value as TipoCriativo)}>
              {TIPOS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </Campo>

          <Campo label="Prazo de publicação">
            <Input
              value={prazo}
              onChange={(e) => setPrazo(e.target.value)}
              placeholder="dd/mm"
              inputMode="numeric"
            />
          </Campo>
        </div>

        <Campo label="Campanha">
          <Select value={campanha} onChange={(e) => setCampanha(e.target.value)}>
            {opcoesCampanha.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Campo>

        <Campo label="Legenda do post" erro={erros.legenda}>
          <Textarea
            value={legenda}
            onChange={(e) => setLegenda(e.target.value)}
            placeholder="O texto que acompanha a peça no feed."
          />
        </Campo>
      </div>
    </Modal>
  );
}
