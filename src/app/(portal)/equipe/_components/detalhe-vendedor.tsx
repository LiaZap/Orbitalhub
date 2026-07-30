"use client";

import { X } from "lucide-react";

import { AnelProgresso } from "@/components/ui/anel-orbital";
import { Card, LabelCaps } from "@/components/ui/card";
import {
  ATENDIMENTOS_POR_DIA,
  DIAS_DA_SEMANA,
  ETIQUETAS_FREQUENTES,
  HORARIOS_DE_PICO,
  legendaDaMeta,
  percentualDaMeta,
  type Vendedor,
} from "@/lib/mocks/equipe";
import { AvatarVendedor } from "./avatar-vendedor";

/** Malha das barras: 7 colunas de 24px com 10px de respiro (igual ao prototipo). */
const LARGURA_BARRA = 24;
const PASSO = 34;
const ESCALA = 3.8;
const BASE = 66;

export interface DetalheVendedorProps {
  vendedor: Vendedor;
  /** 1o colocado em VENDAS do time recebido — ganha o anel dourado. */
  primeiro: boolean;
  onFechar: () => void;
}

/**
 * Drill-down lateral do vendedor: meta (anel de progresso), atendimentos por
 * dia, horarios de pico e etiquetas mais frequentes.
 *
 * O anel de progresso e o anel dourado do avatar sao o MESMO ornamento da marca
 * (design-system.md secao 4) — nao ha outro gradiente nesta tela.
 */
export function DetalheVendedor({ vendedor, primeiro, onFechar }: DetalheVendedorProps) {
  const pico = Math.max(...ATENDIMENTOS_POR_DIA);
  const atendimentos = ATENDIMENTOS_POR_DIA.map(
    (valor, i) => `${DIAS_DA_SEMANA[i]} ${valor}`,
  ).join(", ");

  return (
    <Card
      role="region"
      aria-label={`Desempenho de ${vendedor.nome}`}
      className="flex flex-col gap-4 p-5 motion-safe:animate-rise-rapido"
    >
      <header className="flex items-center gap-3">
        <AvatarVendedor vendedor={vendedor} tamanho={44} ouro={primeiro} />

        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-txt-primary">{vendedor.nome}</p>
          <p className="text-[11.5px] text-txt-muted">
            {vendedor.funcao} · desde {vendedor.desde}
          </p>
        </div>

        <button
          type="button"
          onClick={onFechar}
          aria-label={`Fechar o desempenho de ${vendedor.nome}`}
          className="cursor-pointer rounded-controle p-1 text-txt-muted transition-colors duration-150 hover:text-txt-primary"
        >
          <X className="size-4" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </header>

      <div className="flex items-center gap-3.5">
        <AnelProgresso valor={vendedor.vendas} total={vendedor.meta} tamanho={76} espessura={4}>
          <span className="font-display text-[15px] font-bold text-txt-primary">
            {percentualDaMeta(vendedor)}%
          </span>
        </AnelProgresso>

        <div>
          <p className="text-[13px] font-semibold text-txt-primary">Meta do mês</p>
          <p className="mt-0.5 text-[12px] text-txt-muted">{legendaDaMeta(vendedor)}</p>
        </div>
      </div>

      <section>
        <LabelCaps className="mb-2 block">Atendimentos por dia</LabelCaps>

        <svg
          viewBox="0 0 240 70"
          className="block h-auto w-full"
          role="img"
          aria-label={`Atendimentos por dia: ${atendimentos}`}
        >
          {ATENDIMENTOS_POR_DIA.map((valor, i) => {
            const altura = valor * ESCALA;
            return (
              <rect
                key={DIAS_DA_SEMANA[i]}
                x={i * PASSO + 2}
                y={BASE - altura}
                width={LARGURA_BARRA}
                height={altura}
                rx={4}
                fill={valor === pico ? "var(--ciano)" : "var(--primario)"}
              />
            );
          })}
        </svg>

        <div className="mt-1 flex justify-between text-[10px] text-txt-muted" aria-hidden="true">
          {DIAS_DA_SEMANA.map((dia) => (
            <span key={dia}>{dia}</span>
          ))}
        </div>
      </section>

      <section>
        <LabelCaps className="mb-2 block">Horários de pico</LabelCaps>
        <div className="flex flex-wrap gap-1.5">
          {HORARIOS_DE_PICO.map((faixa) => (
            <span
              key={faixa}
              className="rounded-pill border border-borda-2 bg-elevated px-2.5 py-1 text-[11.5px] text-txt-soft"
            >
              {faixa}
            </span>
          ))}
        </div>
      </section>

      <section>
        <LabelCaps className="mb-2 block">Etiquetas mais frequentes</LabelCaps>
        <dl className="flex flex-col gap-1.5">
          {ETIQUETAS_FREQUENTES.map((item) => (
            <div key={item.etiqueta} className="flex justify-between text-[12.5px]">
              <dt className="text-txt-soft">{item.etiqueta}</dt>
              <dd className="tabular text-txt-muted">{item.percentual}%</dd>
            </div>
          ))}
        </dl>
      </section>
    </Card>
  );
}
