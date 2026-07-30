"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { LabelCaps } from "@/components/ui/card";
import { Campo, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import {
  REGIMES,
  valorEmReais,
  type NovaEmpresa,
  type Regime,
} from "@/lib/mocks/financeiro";
import { Chip } from "./chip";

export interface ModalNovaEmpresaProps {
  aberto: boolean;
  onFechar: () => void;
  onSalvar: (dados: NovaEmpresa) => void;
}

/**
 * Cadastro de loja / empresa (multi-CNPJ). O saldo da conta bancaria e MANUAL:
 * sem Open Finance no MVP — o dono informa e atualiza quando quiser, direto no
 * cartao da empresa.
 */
export function ModalNovaEmpresa({ aberto, onFechar, onSalvar }: ModalNovaEmpresaProps) {
  const { toast } = useToast();

  const [nome, setNome] = React.useState("");
  const [razao, setRazao] = React.useState("");
  const [cnpj, setCnpj] = React.useState("");
  const [banco, setBanco] = React.useState("");
  const [saldo, setSaldo] = React.useState("");
  const [regime, setRegime] = React.useState<Regime>("Simples Nacional");
  const [erro, setErro] = React.useState<string | undefined>();

  React.useEffect(() => {
    if (!aberto) return;
    setNome("");
    setRazao("");
    setCnpj("");
    setBanco("");
    setSaldo("");
    setRegime("Simples Nacional");
    setErro(undefined);
  }, [aberto]);

  function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!nome.trim()) {
      setErro("Informe o nome fantasia da loja.");
      toast("Revise os campos destacados para continuar.", "atencao");
      return;
    }

    setErro(undefined);
    onSalvar({
      nome,
      razao,
      cnpj,
      regime,
      banco,
      saldo: valorEmReais(saldo),
    });
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo="Cadastrar loja / empresa"
      descricao="Cada CNPJ vira uma loja no seletor — e passa a filtrar a tela inteira."
      className="max-w-[460px]"
    >
      <form onSubmit={enviar} className="flex flex-col gap-3.5">
        <Campo label="Nome fantasia" erro={erro}>
          <Input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Merlos Outlet"
          />
        </Campo>

        <Campo label="Razão social">
          <Input
            value={razao}
            onChange={(e) => setRazao(e.target.value)}
            placeholder="Ex.: Merlos Outlet Comércio Ltda"
          />
        </Campo>

        <div className="grid grid-cols-[1.2fr_1fr] gap-2.5">
          <Campo label="CNPJ">
            <Input
              value={cnpj}
              onChange={(e) => setCnpj(e.target.value)}
              placeholder="00.000.000/0001-00"
              inputMode="numeric"
              className="tabular"
            />
          </Campo>

          <Campo label="Banco principal">
            <Input
              value={banco}
              onChange={(e) => setBanco(e.target.value)}
              placeholder="Ex.: Itaú PJ"
            />
          </Campo>
        </div>

        <div>
          <Campo label="Saldo atual da conta (R$)">
            <Input
              value={saldo}
              onChange={(e) => setSaldo(e.target.value)}
              placeholder="0,00 · informe como na sua planilha"
              inputMode="decimal"
              className="tabular"
            />
          </Campo>
          <p className="mt-1.5 text-[11px] leading-relaxed text-txt-muted">
            O saldo é informado por você e atualizado quando quiser, direto no cartão da
            empresa. Nada é lido do banco automaticamente.
          </p>
        </div>

        <div role="group" aria-label="Regime tributário">
          <LabelCaps className="mb-1.5 block">Regime tributário</LabelCaps>
          <div className="flex flex-wrap gap-1.5">
            {REGIMES.map((opcao) => (
              <Chip key={opcao} ativo={regime === opcao} onClick={() => setRegime(opcao)}>
                {opcao}
              </Chip>
            ))}
          </div>
        </div>

        <Botao type="submit" tamanho="lg" className="mt-1 w-full">
          Cadastrar empresa
        </Botao>
      </form>
    </Modal>
  );
}
