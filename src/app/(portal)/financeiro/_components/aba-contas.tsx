"use client";

import { Bell, Check, Plus } from "lucide-react";

import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import {
  apelidoDaLoja,
  FILTROS_CONTA,
  moeda,
  SEM_LEMBRETE,
  statusDaConta,
  TOM_STATUS_CONTA,
  type Conta,
  type Empresa,
  type FiltroConta,
} from "@/lib/mocks/financeiro";
import { cn } from "@/lib/utils";
import { Chip } from "./chip";

export interface AbaContasProps {
  contas: readonly Conta[];
  empresas: readonly Empresa[];
  pagas: Record<string, boolean>;
  filtro: FiltroConta;
  onFiltrar: (filtro: FiltroConta) => void;
  onAlternarPagamento: (conta: Conta) => void;
  onNovoLancamento: () => void;
}

/**
 * Contas a pagar e a receber. Checkbox marca pago/recebido (com toast),
 * ATRASADO em vermelho, lembrete de vencimento visivel em cada linha.
 */
export function AbaContas({
  contas,
  empresas,
  pagas,
  filtro,
  onFiltrar,
  onAlternarPagamento,
  onNovoLancamento,
}: AbaContasProps) {
  return (
    <div>
      <div className="mb-3.5 flex flex-wrap gap-1.5" role="group" aria-label="Filtrar contas">
        {FILTROS_CONTA.map((opcao) => (
          <Chip key={opcao} ativo={filtro === opcao} onClick={() => onFiltrar(opcao)}>
            {opcao}
          </Chip>
        ))}
      </div>

      {contas.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-card border border-borda bg-surface px-8 py-14 text-center motion-safe:animate-rise">
          <AnelOrbital tamanho={64}>
            <span className="text-[22px]" aria-hidden="true">
              🛰️
            </span>
          </AnelOrbital>
          <div className="space-y-1.5">
            <p className="font-display text-[17px] font-medium text-txt-primary">
              Nenhuma conta por aqui
            </p>
            <p className="mx-auto max-w-sm text-[13px] leading-relaxed text-txt-muted">
              Nada a pagar nem a receber com este filtro. Registre um lançamento e nós
              lembramos você do vencimento pelo WhatsApp.
            </p>
          </div>
          <Botao onClick={onNovoLancamento}>
            <Plus strokeWidth={1.5} aria-hidden="true" />
            Novo lançamento
          </Botao>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {contas.map((conta, i) => {
            const paga = Boolean(pagas[conta.id]);
            const status = statusDaConta(conta, paga);
            const receber = conta.tipo === "receber";

            return (
              <li
                key={conta.id}
                className="flex flex-wrap items-center gap-3 rounded-card border border-borda bg-surface px-4 py-3.5 motion-safe:animate-rise"
                style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}
              >
                <button
                  type="button"
                  onClick={() => onAlternarPagamento(conta)}
                  aria-pressed={paga}
                  aria-label={
                    receber
                      ? `Marcar ${conta.descricao} como recebida`
                      : `Marcar ${conta.descricao} como paga`
                  }
                  className={cn(
                    "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border-[1.5px]",
                    "transition-colors duration-150 ease-out",
                    paga
                      ? "border-sucesso bg-sucesso/15 text-sucesso"
                      : "border-borda-4 hover:border-sucesso",
                  )}
                >
                  {paga && <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />}
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "truncate text-[13.5px] font-medium",
                      paga ? "text-txt-muted line-through" : "text-txt-primary",
                    )}
                  >
                    {conta.descricao}
                  </p>
                  <p className="mt-0.5 text-[11px] text-txt-muted">{conta.vencimento}</p>
                </div>

                <Badge tom="neutro">{apelidoDaLoja(empresas, conta.loja)}</Badge>

                <Badge tom={receber ? "sucesso" : "primario"}>{conta.categoria}</Badge>

                {conta.lembrete !== SEM_LEMBRETE && (
                  <Badge tom="informativo" title="Lembrete configurado">
                    <Bell className="size-2.5" strokeWidth={1.5} aria-hidden="true" />
                    {conta.lembrete}
                  </Badge>
                )}

                <Badge tom={TOM_STATUS_CONTA[status]}>{status}</Badge>

                <span
                  className={cn(
                    "tabular w-[110px] text-right text-[13.5px] font-semibold",
                    receber
                      ? "text-sucesso"
                      : paga
                        ? "text-txt-muted"
                        : "text-txt-primary",
                  )}
                >
                  {receber ? "+ " : "− "}
                  {moeda(conta.valor)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
