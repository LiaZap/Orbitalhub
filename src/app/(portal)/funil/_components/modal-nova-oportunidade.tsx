"use client";

import * as React from "react";

import { useSessao } from "@/components/providers/sessao-provider";
import { Botao } from "@/components/ui/button";
import { Campo, Input, Label } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { lerValor, ORIGENS, type EtapaIndice, type Origem } from "@/lib/mocks/funil";
import { cn } from "@/lib/utils";

export interface NovaOportunidade {
  nome: string;
  detalhe: string;
  valor: number;
  origem: Origem;
  etapa: EtapaIndice;
}

export interface ModalNovaOportunidadeProps {
  aberto: boolean;
  onFechar: () => void;
  onCriar: (dados: NovaOportunidade) => void;
}

/** Chip selecionavel (origem e etapa) — pill, ativo em azul translucido. */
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
 * Nova oportunidade. As ETAPAS vem do preset de nicho do tenant — em uma escola
 * o mesmo modal oferece "Interessado / Visita agendada / ...". Nada hardcodado.
 */
export function ModalNovaOportunidade({
  aberto,
  onFechar,
  onCriar,
}: ModalNovaOportunidadeProps) {
  const { nicho } = useSessao();
  const { toast } = useToast();
  const idOrigem = React.useId();
  const idEtapa = React.useId();

  const [nome, setNome] = React.useState("");
  const [detalhe, setDetalhe] = React.useState("");
  const [valor, setValor] = React.useState("");
  const [origem, setOrigem] = React.useState<Origem>("WhatsApp");
  const [etapa, setEtapa] = React.useState<EtapaIndice>(0);
  const [erro, setErro] = React.useState("");

  /** Reabrir sempre comeca do zero (o prototipo tambem reseta em openNewOpp). */
  function fechar() {
    setNome("");
    setDetalhe("");
    setValor("");
    setOrigem("WhatsApp");
    setEtapa(0);
    setErro("");
    onFechar();
  }

  function criar() {
    if (!nome.trim()) {
      setErro("Informe o nome do contato");
      toast("Informe o nome do contato", "atencao");
      return;
    }
    onCriar({
      nome: nome.trim(),
      detalhe: detalhe.trim() || "—",
      valor: lerValor(valor),
      origem,
      etapa,
    });
    fechar();
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={fechar}
      titulo="Nova oportunidade"
      descricao={`Ela entra no ${nicho.funil.toLowerCase()} na etapa que você escolher.`}
      rodape={
        <>
          <Botao variante="fantasma" onClick={fechar}>
            Cancelar
          </Botao>
          <Botao onClick={criar}>Criar oportunidade</Botao>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Campo label="Nome / contato" erro={erro}>
          <Input
            value={nome}
            onChange={(e) => {
              setNome(e.target.value);
              if (erro) setErro("");
            }}
            placeholder="Nome do cliente ou empresa"
            autoFocus
          />
        </Campo>

        <Campo label="Detalhe">
          <Input
            value={detalhe}
            onChange={(e) => setDetalhe(e.target.value)}
            placeholder={nicho.detalhePlaceholder}
          />
        </Campo>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <Campo label="Valor estimado (R$)">
            <Input
              value={valor}
              onChange={(e) => setValor(e.target.value)}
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
          <Label id={idEtapa}>Etapa</Label>
          <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby={idEtapa}>
            {nicho.etapas.map((rotulo, i) => (
              <button
                key={rotulo}
                type="button"
                onClick={() => setEtapa(i as EtapaIndice)}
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
