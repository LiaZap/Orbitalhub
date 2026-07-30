"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { Campo, Input, Label } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { type PlanoHub } from "@/lib/mocks/central";
import { NICHOS, type Nicho } from "@/lib/nichos/presets";
import { cn } from "@/lib/utils";

/** Dados crus do formulario — a conta em si e montada pelo pai. */
export interface NovaContaDados {
  nome: string;
  email: string;
  segmento: Nicho;
  plano: string;
}

const SEGMENTOS = Object.keys(NICHOS) as Nicho[];
const moeda = (n: number) => `R$ ${n.toLocaleString("pt-BR")}`;

function chipClasse(ativo: boolean) {
  return cn(
    "cursor-pointer rounded-controle border px-3 py-1.5 text-[12px] font-medium transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
    ativo
      ? "border-primario bg-primario/12 text-primario"
      : "border-borda-3 text-txt-muted hover:border-borda-4 hover:text-txt-primary",
  );
}

export interface ModalNovaContaProps {
  aberto: boolean;
  planos: readonly PlanoHub[];
  onFechar: () => void;
  onCriar: (dados: NovaContaDados) => void;
}

/**
 * Nova conta de cliente (Central Orbital). O segmento define o preset de nicho
 * (funil, cobrancas e linguagem) e o plano define o MRR. Prototipo: modal
 * "Nova conta de cliente" (design_handoff/Orbital Hub.dc.html).
 */
export function ModalNovaConta({ aberto, planos, onFechar, onCriar }: ModalNovaContaProps) {
  /** Órbita Completa (2º) é o padrão, como no protótipo. */
  const planoPadrao = planos[1]?.nome ?? planos[0]?.nome ?? "";

  const [nome, setNome] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [segmento, setSegmento] = React.useState<Nicho>("varejo");
  const [plano, setPlano] = React.useState(planoPadrao);
  const [erro, setErro] = React.useState<string>();

  // Reinicia os campos a cada abertura (openNewAcc no prototipo).
  React.useEffect(() => {
    if (!aberto) return;
    setNome("");
    setEmail("");
    setSegmento("varejo");
    setPlano(planoPadrao);
    setErro(undefined);
  }, [aberto, planoPadrao]);

  function submeter() {
    // Validacao na fronteira: nome e obrigatorio.
    if (!nome.trim()) {
      setErro("Informe o nome da empresa");
      return;
    }
    onCriar({ nome: nome.trim(), email: email.trim(), segmento, plano });
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo="Nova conta de cliente"
      descricao="O dono recebe um convite de acesso ao portal"
      rodape={
        <>
          <Botao variante="fantasma" onClick={onFechar}>
            Cancelar
          </Botao>
          <Botao onClick={submeter}>Criar conta e enviar convite</Botao>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Campo label="Nome da empresa" erro={erro}>
          <Input
            value={nome}
            onChange={(e) => {
              setNome(e.target.value);
              if (erro) setErro(undefined);
            }}
            placeholder="Ex.: Ótica Visão Clara"
            autoComplete="off"
          />
        </Campo>

        <div>
          <Label htmlFor="nova-conta-email">E-mail ou WhatsApp do dono</Label>
          <Input
            id="nova-conta-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Convite de acesso será enviado"
            autoComplete="off"
          />
        </div>

        <div role="group" aria-label="Segmento">
          <p className="mb-1.5 text-[12px] font-medium text-txt-muted">
            Segmento (define funil, cobranças e linguagem)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SEGMENTOS.map((chave) => (
              <button
                key={chave}
                type="button"
                aria-pressed={segmento === chave}
                onClick={() => setSegmento(chave)}
                className={chipClasse(segmento === chave)}
              >
                {NICHOS[chave].label}
              </button>
            ))}
          </div>
        </div>

        <div role="group" aria-label="Plano">
          <p className="mb-1.5 text-[12px] font-medium text-txt-muted">Plano</p>
          <div className="flex flex-wrap gap-1.5">
            {planos.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={plano === p.nome}
                onClick={() => setPlano(p.nome)}
                className={chipClasse(plano === p.nome)}
              >
                {p.nome} · {moeda(p.preco)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
