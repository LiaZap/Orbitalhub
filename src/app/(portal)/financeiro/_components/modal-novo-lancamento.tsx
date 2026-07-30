"use client";

import * as React from "react";
import { Check, Circle } from "lucide-react";

import { Botao } from "@/components/ui/button";
import { LabelCaps } from "@/components/ui/card";
import { Campo, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import {
  CATEGORIAS,
  dataValida,
  LEMBRETE_PADRAO_CONTA,
  LEMBRETES,
  TODAS,
  valorEmReais,
  type CategoriaLancamento,
  type Empresa,
  type FiltroLoja,
  type NovoLancamento,
  type TipoLancamento,
} from "@/lib/mocks/financeiro";
import { cn } from "@/lib/utils";
import { Chip } from "./chip";

export interface ModalNovoLancamentoProps {
  aberto: boolean;
  empresas: readonly Empresa[];
  /** Loja do seletor da tela — ja vem pre-selecionada no formulario. */
  lojaSelecionada: FiltroLoja;
  onFechar: () => void;
  onSalvar: (dados: NovoLancamento) => void;
}

interface Erros {
  descricao?: string;
  valor?: string;
  vencimento?: string;
}

/**
 * "+ Novo lancamento" — despesa (a pagar) ou receita (a receber), com categoria,
 * loja, recorrencia mensal e LEMBRETE do vencimento por WhatsApp
 * (padrao "1 dia antes", ja marcado — docs/regras-negocio.md secao 6).
 */
export function ModalNovoLancamento({
  aberto,
  empresas,
  lojaSelecionada,
  onFechar,
  onSalvar,
}: ModalNovoLancamentoProps) {
  const { toast } = useToast();

  // CHAVE da loja (não o id): casa com o filtro multi-loja e os mapas de relatório.
  const lojaPadrao = lojaSelecionada !== TODAS ? lojaSelecionada : (empresas[0]?.chave ?? "");

  const [tipo, setTipo] = React.useState<TipoLancamento>("pagar");
  const [descricao, setDescricao] = React.useState("");
  const [categoria, setCategoria] = React.useState<CategoriaLancamento>("Fornecedores");
  const [loja, setLoja] = React.useState(lojaPadrao);
  const [valor, setValor] = React.useState("");
  const [vencimento, setVencimento] = React.useState("");
  const [recorrente, setRecorrente] = React.useState(false);
  const [lembrete, setLembrete] = React.useState(LEMBRETE_PADRAO_CONTA);
  const [erros, setErros] = React.useState<Erros>({});

  // Reabrir o modal recomeca o formulario com a loja do seletor da tela.
  React.useEffect(() => {
    if (!aberto) return;
    setTipo("pagar");
    setDescricao("");
    setCategoria("Fornecedores");
    setLoja(lojaPadrao);
    setValor("");
    setVencimento("");
    setRecorrente(false);
    setLembrete(LEMBRETE_PADRAO_CONTA);
    setErros({});
  }, [aberto, lojaPadrao]);

  function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const encontrados: Erros = {};
    if (!descricao.trim()) encontrados.descricao = "Dê uma descrição ao lançamento.";
    if (valorEmReais(valor) <= 0) encontrados.valor = "Informe um valor maior que zero.";
    // Vencimento e opcional (fica "sem vencimento") — mas, se preenchido, tem que
    // ser data de verdade: senao a lista mostraria "vence banana".
    if (vencimento.trim() && !dataValida(vencimento)) {
      encontrados.vencimento = "Use o formato dd/mm/aaaa.";
    }

    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) {
      toast("Revise os campos destacados para continuar.", "atencao");
      return;
    }

    onSalvar({
      descricao,
      categoria,
      tipo,
      loja,
      valor: valorEmReais(valor),
      vencimento,
      lembrete,
      recorrente,
    });
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo="Novo lançamento"
      descricao="Uma conta a pagar ou a receber. Nós lembramos você antes do vencimento."
      className="max-w-[440px]"
    >
      <form onSubmit={enviar} className="flex flex-col gap-3.5">
        <div className="flex gap-1.5" role="group" aria-label="Tipo do lançamento">
          {(["pagar", "receber"] as const).map((opcao) => (
            <button
              key={opcao}
              type="button"
              aria-pressed={tipo === opcao}
              onClick={() => setTipo(opcao)}
              className={cn(
                "flex-1 cursor-pointer rounded-controle border py-2.5 text-[12.5px] font-semibold",
                "transition-colors duration-150 ease-out",
                tipo === opcao
                  ? opcao === "pagar"
                    ? "border-erro bg-erro/12 text-erro"
                    : "border-sucesso bg-sucesso/12 text-sucesso"
                  : "border-borda-2 text-txt-muted hover:border-borda-4 hover:text-txt-primary",
              )}
            >
              {opcao === "pagar" ? "Despesa (a pagar)" : "Receita (a receber)"}
            </button>
          ))}
        </div>

        <Campo label="Descrição" erro={erros.descricao}>
          <Input
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex.: Compra de embalagens"
          />
        </Campo>

        <div role="group" aria-label="Categoria">
          <LabelCaps className="mb-1.5 block">Categoria</LabelCaps>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIAS.map((opcao) => (
              <Chip
                key={opcao}
                ativo={categoria === opcao}
                onClick={() => setCategoria(opcao)}
              >
                {opcao}
              </Chip>
            ))}
          </div>
        </div>

        <div role="group" aria-label="Loja">
          <LabelCaps className="mb-1.5 block">Loja</LabelCaps>
          <div className="flex flex-wrap gap-1.5">
            {empresas.map((empresa) => (
              <Chip
                key={empresa.id}
                ativo={loja === empresa.chave}
                onClick={() => setLoja(empresa.chave)}
              >
                {empresa.nome}
              </Chip>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Campo label="Valor (R$)" erro={erros.valor}>
            <Input
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
              inputMode="decimal"
              className="tabular"
            />
          </Campo>

          <Campo label="Vencimento" erro={erros.vencimento}>
            <Input
              value={vencimento}
              onChange={(e) => setVencimento(e.target.value)}
              placeholder="dd/mm/aaaa"
              inputMode="numeric"
              className="tabular"
            />
          </Campo>
        </div>

        <Chip
          ativo={recorrente}
          onClick={() => setRecorrente((atual) => !atual)}
          className="self-start"
        >
          {recorrente ? (
            <Check className="mr-1 inline size-3" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Circle className="mr-1 inline size-3" strokeWidth={1.5} aria-hidden="true" />
          )}
          Repete todo mês (recorrente)
        </Chip>

        <div
          className="rounded-[10px] border border-primario/30 bg-primario/8 px-3.5 py-3"
          role="group"
          aria-label="Lembrete do vencimento"
        >
          <LabelCaps className="mb-2 block text-violet-soft">
            Lembrete do vencimento
          </LabelCaps>
          <div className="flex flex-wrap gap-1.5">
            {LEMBRETES.map((opcao) => (
              <Chip key={opcao} ativo={lembrete === opcao} onClick={() => setLembrete(opcao)}>
                {opcao}
              </Chip>
            ))}
          </div>
        </div>

        <Botao type="submit" tamanho="lg" className="mt-1 w-full">
          Salvar lançamento
        </Botao>
      </form>
    </Modal>
  );
}
