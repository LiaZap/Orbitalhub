"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { Botao } from "@/components/ui/button";
import { Campo, Input, Textarea } from "@/components/ui/input";
import { LabelCaps } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import {
  dataValida,
  FORMAS,
  LEMBRETE_PADRAO,
  TIPOS,
  valorEmReais,
  type FormaPagamento,
  type NovaCobranca,
  type TipoCobranca,
} from "@/lib/mocks/cobrancas";
import { cn } from "@/lib/utils";

export interface ModalNovaCobrancaProps {
  aberto: boolean;
  onFechar: () => void;
  /** Resolve quando o documento foi criado e enviado; REJEITA se o envio falhar. */
  aoCriar: (dados: NovaCobranca) => Promise<void>;
}

interface Erros {
  cliente?: string;
  valor?: string;
  vencimento?: string;
}

/** Chip de escolha unica (tipo / forma de pagamento) — mesmo padrao do prototipo. */
function chip(ativo: boolean): string {
  return cn(
    "cursor-pointer rounded-pill border px-3 py-1.5 text-[12px] font-medium",
    "transition-colors duration-150 ease-out",
    ativo
      ? "border-primario bg-primario/15 text-violet-soft"
      : "border-borda-2 text-txt-muted hover:border-borda-4 hover:text-txt-primary",
  );
}

/**
 * Criacao de cobranca / orcamento / matricula — o titulo e o rotulo do botao
 * vem do preset de nicho do tenant (nunca hardcodados).
 *
 * O lembrete de vencimento por WhatsApp ja nasce MARCADO
 * (docs/regras-negocio.md secao 6).
 */
export function ModalNovaCobranca({ aberto, onFechar, aoCriar }: ModalNovaCobrancaProps) {
  const { nicho } = useSessao();
  const { toast } = useToast();
  const idLembrete = React.useId();

  const [cliente, setCliente] = React.useState("");
  const [telefone, setTelefone] = React.useState("");
  const [descricao, setDescricao] = React.useState("");
  const [valor, setValor] = React.useState("");
  const [vencimento, setVencimento] = React.useState("");
  const [tipo, setTipo] = React.useState<TipoCobranca>("Único");
  const [forma, setForma] = React.useState<FormaPagamento>("PIX");
  const [lembrete, setLembrete] = React.useState(LEMBRETE_PADRAO);

  const [erros, setErros] = React.useState<Erros>({});
  const [enviando, setEnviando] = React.useState(false);

  function validar(): Erros {
    const encontrados: Erros = {};
    if (!cliente.trim()) encontrados.cliente = "Informe o cliente.";
    if (valorEmReais(valor) <= 0) encontrados.valor = "Informe um valor maior que zero.";
    if (!dataValida(vencimento)) encontrados.vencimento = "Use o formato dd/mm/aaaa.";
    return encontrados;
  }

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const encontrados = validar();
    setErros(encontrados);
    if (Object.keys(encontrados).length > 0) {
      toast("Revise os campos destacados para continuar.", "atencao");
      return;
    }

    setEnviando(true);
    try {
      await aoCriar({
        cliente,
        telefone: telefone.trim(),
        descricao,
        valor: valorEmReais(valor),
        vencimento: vencimento.trim(),
        tipo,
        forma,
        lembrete,
      });
    } catch {
      toast("Não foi possível enviar por WhatsApp. Tente de novo.", "erro");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo={nicho.documento}
      descricao="O cliente recebe o link no WhatsApp e você acompanha até o pagamento."
      className="max-w-[440px]"
    >
      <form onSubmit={enviar} className="flex flex-col gap-3.5">
        <Campo label="Cliente" erro={erros.cliente}>
          <Input
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
            placeholder="Nome do cliente"
            autoFocus
          />
        </Campo>

        <Campo label="WhatsApp do cliente (para o lembrete)">
          <Input
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            placeholder="Ex.: 5511998765432"
            inputMode="tel"
            className="tabular"
          />
        </Campo>

        <Campo label="Descrição / itens">
          <Textarea
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder={nicho.detalhePlaceholder}
          />
        </Campo>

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

          <Campo label="Validade / vencimento" erro={erros.vencimento}>
            <Input
              value={vencimento}
              onChange={(e) => setVencimento(e.target.value)}
              placeholder="dd/mm/aaaa"
              inputMode="numeric"
              className="tabular"
            />
          </Campo>
        </div>

        <div role="group" aria-label="Tipo do documento">
          <LabelCaps className="mb-1.5 block">TIPO</LabelCaps>
          <div className="flex flex-wrap gap-1.5">
            {TIPOS.map((opcao) => (
              <button
                key={opcao}
                type="button"
                onClick={() => setTipo(opcao)}
                aria-pressed={tipo === opcao}
                className={chip(tipo === opcao)}
              >
                {opcao === "Recorrente" ? "Recorrente (mensal)" : opcao}
              </button>
            ))}
          </div>
        </div>

        <div role="group" aria-label="Forma de pagamento">
          <LabelCaps className="mb-1.5 block">FORMA DE PAGAMENTO</LabelCaps>
          <div className="flex flex-wrap gap-1.5">
            {FORMAS.map((opcao) => (
              <button
                key={opcao}
                type="button"
                onClick={() => setForma(opcao)}
                aria-pressed={forma === opcao}
                className={chip(forma === opcao)}
              >
                {opcao}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-controle border border-primario/30 bg-primario/8 px-3.5 py-3">
          <input
            id={idLembrete}
            type="checkbox"
            checked={lembrete}
            onChange={(e) => setLembrete(e.target.checked)}
            className="size-5 shrink-0 cursor-pointer accent-primario"
          />
          <label
            htmlFor={idLembrete}
            className="cursor-pointer text-[12px] leading-snug text-txt-soft"
          >
            Lembrar o cliente por WhatsApp 1 dia antes do vencimento
          </label>
        </div>

        <Botao type="submit" tamanho="lg" disabled={enviando} className="mt-1 w-full">
          {enviando && (
            <Loader2
              strokeWidth={1.5}
              aria-hidden="true"
              className="motion-safe:animate-spin"
            />
          )}
          {enviando ? "Enviando…" : "Criar e enviar por WhatsApp"}
        </Botao>
      </form>
    </Modal>
  );
}
