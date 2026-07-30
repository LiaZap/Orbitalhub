"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { Campo, Input, Label } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { ETAPAS_FUNIL_AGENCIA, PROSPECTS } from "@/lib/mocks/central";
import { lerValor } from "@/lib/mocks/funil";
import { cn } from "@/lib/utils";

export interface NovoProspect {
  nome: string;
  mrrPotencial: number;
  origem: string;
  responsavel: string;
  etapa: number;
}

export interface ModalNovoProspectProps {
  aberto: boolean;
  onFechar: () => void;
  onCriar: (dados: NovoProspect) => void;
}

/** Origens de prospeccao da agencia e responsaveis (derivados do time atual). */
const ORIGENS = ["Indicação", "Instagram", "Anúncio", "WhatsApp"] as const;
const RESPONSAVEIS: readonly string[] = [...new Set(PROSPECTS.map((p) => p.responsavel))];
const RESP_INICIAL = RESPONSAVEIS[0] ?? "";

/** Chip selecionavel — pill, ativo em azul translucido. */
function chip(ativo: boolean) {
  return cn(
    "cursor-pointer rounded-pill border px-3 py-1 text-[11.5px] font-medium whitespace-nowrap",
    "transition-colors duration-150 ease-out",
    ativo
      ? "border-primario/50 bg-primario/18 text-violet-soft"
      : "border-borda bg-surface text-txt-muted hover:border-borda-4 hover:text-txt-primary",
  );
}

/**
 * Novo prospect no funil DA AGENCIA (venda de plano). Etapas vem de
 * ETAPAS_FUNIL_AGENCIA — nao confundir com o funil do cliente.
 */
export function ModalNovoProspect({ aberto, onFechar, onCriar }: ModalNovoProspectProps) {
  const { toast } = useToast();
  const idOrigem = React.useId();
  const idResp = React.useId();
  const idEtapa = React.useId();

  const [nome, setNome] = React.useState("");
  const [mrr, setMrr] = React.useState("");
  const [origem, setOrigem] = React.useState<string>(ORIGENS[0]);
  const [responsavel, setResponsavel] = React.useState<string>(RESP_INICIAL);
  const [etapa, setEtapa] = React.useState(0);
  const [erro, setErro] = React.useState("");

  function fechar() {
    setNome("");
    setMrr("");
    setOrigem(ORIGENS[0]);
    setResponsavel(RESP_INICIAL);
    setEtapa(0);
    setErro("");
    onFechar();
  }

  function criar() {
    if (!nome.trim()) {
      setErro("Informe o nome do prospect");
      toast("Informe o nome do prospect", "atencao");
      return;
    }
    onCriar({
      nome: nome.trim(),
      mrrPotencial: lerValor(mrr),
      origem,
      responsavel,
      etapa,
    });
    fechar();
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={fechar}
      titulo="Novo prospect"
      descricao="Ele entra no funil da agência na etapa que você escolher."
      rodape={
        <>
          <Botao variante="fantasma" onClick={fechar}>
            Cancelar
          </Botao>
          <Botao onClick={criar}>Adicionar ao funil</Botao>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Campo label="Nome do prospect" erro={erro}>
          <Input
            value={nome}
            onChange={(e) => {
              setNome(e.target.value);
              if (erro) setErro("");
            }}
            placeholder="Empresa ou contato"
            autoFocus
          />
        </Campo>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <Campo label="MRR potencial (R$/mês)">
            <Input
              value={mrr}
              onChange={(e) => setMrr(e.target.value)}
              inputMode="decimal"
              placeholder="0,00"
              className="tabular"
            />
          </Campo>

          <div>
            <Label id={idOrigem}>Origem</Label>
            <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby={idOrigem}>
              {ORIGENS.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setOrigem(o)}
                  aria-pressed={origem === o}
                  className={chip(origem === o)}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Label id={idResp}>Responsável</Label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby={idResp}>
            {RESPONSAVEIS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setResponsavel(r)}
                aria-pressed={responsavel === r}
                className={chip(responsavel === r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label id={idEtapa}>Etapa</Label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby={idEtapa}>
            {ETAPAS_FUNIL_AGENCIA.map((rotulo, i) => (
              <button
                key={rotulo}
                type="button"
                onClick={() => setEtapa(i)}
                aria-pressed={etapa === i}
                className={chip(etapa === i)}
              >
                {rotulo}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
