"use client";

import * as React from "react";
import { Pencil, Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { Card, LabelCaps } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import {
  faturamentoDaEmpresa,
  iniciaisDe,
  moeda,
  valorEmReais,
  type Empresa,
} from "@/lib/mocks/financeiro";

export interface CartaoEmpresaProps {
  empresa: Empresa;
  indice: number;
  onSalvarSaldo: (empresaId: string, indice: number, saldo: number) => void;
  onVincularConta: (empresaId: string, banco: string, saldo: number) => void;
}

/**
 * Cartao de empresa / loja: CNPJ, razao, regime e as contas bancarias com
 * SALDO MANUAL editavel inline, estilo planilha (clique no valor -> input ->
 * Enter ou OK). Sem Open Finance no MVP: o dono informa o saldo.
 */
export function CartaoEmpresa({
  empresa,
  indice,
  onSalvarSaldo,
  onVincularConta,
}: CartaoEmpresaProps) {
  const { toast } = useToast();

  const [editando, setEditando] = React.useState<number | null>(null);
  const [valor, setValor] = React.useState("");

  const [vinculando, setVinculando] = React.useState(false);
  const [novoBanco, setNovoBanco] = React.useState("");
  const [novoSaldo, setNovoSaldo] = React.useState("");

  function abrirEdicao(i: number, saldo: number) {
    setEditando(i);
    // pt-BR: vírgula decimal — senão valorEmReais lê o ponto como milhar e infla 100x.
    setValor(String(saldo).replace(".", ","));
  }

  function salvar(i: number) {
    onSalvarSaldo(empresa.id, i, valorEmReais(valor));
    setEditando(null);
  }

  function vincular() {
    if (!novoBanco.trim()) {
      toast("Informe o nome do banco para vincular a conta.", "atencao");
      return;
    }
    onVincularConta(empresa.id, novoBanco.trim(), valorEmReais(novoSaldo));
    setVinculando(false);
    setNovoBanco("");
    setNovoSaldo("");
  }

  return (
    <Card
      className="p-5 motion-safe:animate-rise"
      style={{ animationDelay: `${Math.min(indice, 6) * 50}ms` }}
    >
      <div className="mb-3.5 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-pill text-[13px] font-semibold"
          style={{
            background: `color-mix(in srgb, ${empresa.cor} 15%, transparent)`,
            color: empresa.cor,
          }}
        >
          {iniciaisDe(empresa.nome)}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-txt-primary">{empresa.nome}</p>
          <p className="truncate text-[11.5px] text-txt-muted">{empresa.tipo}</p>
        </div>

        <Badge tom="neutro">{empresa.regime}</Badge>
      </div>

      <dl className="mb-3.5 grid grid-cols-2 gap-2.5">
        <div>
          <LabelCaps className="text-[10.5px] tracking-[0.05em]">Razão social</LabelCaps>
          <dd className="mt-0.5 text-[12.5px] text-txt-soft">{empresa.razao}</dd>
        </div>
        <div>
          <LabelCaps className="text-[10.5px] tracking-[0.05em]">CNPJ</LabelCaps>
          <dd className="tabular mt-0.5 text-[12.5px] text-txt-soft">{empresa.cnpj}</dd>
        </div>
        <div>
          <LabelCaps className="text-[10.5px] tracking-[0.05em]">
            Inscrição estadual
          </LabelCaps>
          <dd className="tabular mt-0.5 text-[12.5px] text-txt-soft">{empresa.ie}</dd>
        </div>
        <div>
          <LabelCaps className="text-[10.5px] tracking-[0.05em]">
            Faturamento no mês
          </LabelCaps>
          <dd className="tabular mt-0.5 text-[12.5px] font-semibold text-sucesso">
            {moeda(faturamentoDaEmpresa(empresa.chave))}
          </dd>
        </div>
      </dl>

      <LabelCaps className="mb-2 block text-[10.5px] tracking-[0.05em]">
        Contas bancárias
      </LabelCaps>

      <ul className="flex flex-col gap-1.5">
        {empresa.bancos.map((banco, i) => (
          <li
            key={`${banco.banco}-${i}`}
            className="flex items-center gap-2.5 rounded-controle border border-borda bg-deep px-3 py-2.5"
          >
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-controle bg-elevated text-[11px] font-semibold text-txt-soft"
            >
              {iniciaisDe(banco.banco)}
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-medium text-txt-primary">
                {banco.banco}
              </p>
              <p className="truncate text-[10.5px] text-txt-muted">{banco.detalhe}</p>
            </div>

            {editando === i ? (
              <div className="flex items-center gap-1.5">
                <Input
                  autoFocus
                  aria-label={`Saldo de ${banco.banco}`}
                  value={valor}
                  inputMode="decimal"
                  onChange={(e) => setValor(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") salvar(i);
                    if (e.key === "Escape") setEditando(null);
                  }}
                  className="tabular h-8 w-[104px] border-ciano text-right"
                />
                <Botao tamanho="sm" onClick={() => salvar(i)}>
                  OK
                </Botao>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => abrirEdicao(i, banco.saldo)}
                title="Editar saldo manualmente"
                aria-label={`Editar saldo de ${banco.banco}, hoje ${moeda(banco.saldo)}`}
                className="tabular flex cursor-pointer items-center gap-1.5 rounded-controle px-1.5 py-1 text-[12.5px] font-semibold text-txt-primary transition-colors duration-150 ease-out hover:bg-elevated"
              >
                {moeda(banco.saldo)}
                <Pencil className="size-3 text-txt-muted" strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
          </li>
        ))}

        {vinculando && (
          <li className="flex gap-1.5 rounded-controle border border-primario/50 bg-deep p-2">
            <Input
              autoFocus
              aria-label="Nome do banco"
              placeholder="Banco"
              value={novoBanco}
              onChange={(e) => setNovoBanco(e.target.value)}
              className="h-8 flex-[1.2]"
            />
            <Input
              aria-label="Saldo atual em reais"
              placeholder="Saldo atual (R$)"
              value={novoSaldo}
              inputMode="decimal"
              onChange={(e) => setNovoSaldo(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && vincular()}
              className="tabular h-8 flex-1"
            />
            <Botao tamanho="sm" onClick={vincular}>
              Salvar
            </Botao>
          </li>
        )}

        {!vinculando && (
          <li>
            <button
              type="button"
              onClick={() => setVinculando(true)}
              className="w-full cursor-pointer rounded-controle border border-dashed border-borda-4 px-3 py-2 text-[11.5px] text-txt-muted transition-colors duration-150 ease-out hover:border-primario/50 hover:text-txt-primary"
            >
              <Plus className="mr-1 inline size-3" strokeWidth={1.5} aria-hidden="true" />
              Vincular conta bancária (saldo manual)
            </button>
          </li>
        )}
      </ul>
    </Card>
  );
}
