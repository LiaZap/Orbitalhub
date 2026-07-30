"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { LabelCaps } from "@/components/ui/card";
import { Campo, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import {
  PAPEIS_CONVIDAVEIS,
  type NovoConvite,
  type PapelLabel,
} from "@/lib/mocks/configuracoes";
import { cn } from "@/lib/utils";

export interface ModalConviteProps {
  aberto: boolean;
  onFechar: () => void;
  aoConvidar: (convite: NovoConvite) => void;
}

/** Chip de escolha unica — mesmo padrao do prototipo e das outras telas. */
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
 * Convite de usuario. Nao existe cadastro publico no Hub: quem entra, entra
 * por convite (docs/regras-negocio.md secao 1).
 */
export function ModalConvite({ aberto, onFechar, aoConvidar }: ModalConviteProps) {
  const { toast } = useToast();

  const [nome, setNome] = React.useState("");
  const [contato, setContato] = React.useState("");
  const [papel, setPapel] = React.useState<PapelLabel>("Vendedor");
  const [erroNome, setErroNome] = React.useState<string>();

  function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!nome.trim()) {
      setErroNome("Informe o nome de quem você está convidando.");
      toast("Revise os campos destacados para continuar.", "atencao");
      return;
    }

    setErroNome(undefined);
    aoConvidar({ nome, contato, papel });
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo="Adicionar usuário"
      descricao="A pessoa recebe um convite e escolhe a senha no primeiro acesso."
      className="max-w-[420px]"
    >
      <form onSubmit={enviar} className="flex flex-col gap-3.5">
        <Campo label="Nome" erro={erroNome}>
          <Input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome completo"
            autoFocus
          />
        </Campo>

        <Campo label="E-mail ou WhatsApp">
          <Input
            value={contato}
            onChange={(e) => setContato(e.target.value)}
            placeholder="email@empresa.com ou +55 11…"
          />
        </Campo>

        <div role="group" aria-label="Papel do usuário">
          <LabelCaps className="mb-1.5 block">PAPEL</LabelCaps>
          <div className="flex flex-wrap gap-1.5">
            {PAPEIS_CONVIDAVEIS.map((opcao) => (
              <button
                key={opcao}
                type="button"
                onClick={() => setPapel(opcao)}
                aria-pressed={papel === opcao}
                className={chip(papel === opcao)}
              >
                {opcao}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11.5px] leading-snug text-txt-muted">
            Depois de convidar, você ajusta módulo a módulo no editor de permissões.
          </p>
        </div>

        <Botao type="submit" tamanho="lg" className="mt-1 w-full">
          Enviar convite
        </Botao>
      </form>
    </Modal>
  );
}
