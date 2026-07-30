"use client";

import { Card, CardTitulo, LabelCaps } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSessao } from "@/components/providers/sessao-provider";
import { NICHOS, type Nicho } from "@/lib/nichos/presets";
import { moeda } from "@/lib/mocks/cobrancas";
import {
  contasNoPlano,
  mrrTotal,
  usuariosTotal,
  type ContaCliente,
} from "@/lib/mocks/central";
import { cn } from "@/lib/utils";
import { GraficoMrrAnos } from "./grafico-mrr-anos";

/** KPIs da agência — todos derivados do DB (contas + contagem de demandas abertas). */
function kpisDaAgencia(
  contas: readonly ContaCliente[],
  demandasAbertas: number,
): readonly { label: string; valor: string; sub: string }[] {
  return [
    {
      label: "Contas ativas",
      valor: String(contas.length),
      sub: `${contasNoPlano(contas, "Órbita Completa")} no plano Completa`,
    },
    { label: "MRR", valor: moeda(mrrTotal(contas)), sub: "receita recorrente mensal" },
    { label: "Usuários ativos", valor: String(usuariosTotal(contas)), sub: "em todas as contas" },
    { label: "Demandas abertas", valor: String(demandasAbertas), sub: "aguardando o time" },
  ];
}

/**
 * Atividade recente da agencia — narrativa local desta tela (nao e numero de
 * coerencia), coerente com o estado das contas em central.ts (AutoPeças em
 * atraso, Rota 66 com WhatsApp caido).
 */
type TomAtividade = "sucesso" | "erro" | "informativo" | "atencao";
const COR_DOT: Record<TomAtividade, string> = {
  sucesso: "bg-sucesso",
  erro: "bg-erro",
  informativo: "bg-ciano",
  atencao: "bg-atencao",
};
const ATIVIDADE: readonly { texto: string; quando: string; tom: TomAtividade }[] = [
  { texto: 'Merlos Store aprovou o criativo "Carrossel · Coleção Inverno"', quando: "hoje, 09:14", tom: "sucesso" },
  { texto: "AutoPeças Silva: fatura do plano em atraso (venceu 10/07)", quando: "hoje", tom: "erro" },
  { texto: "Escola Novo Saber conectou o Google Agenda", quando: "ontem", tom: "informativo" },
  { texto: "Rota 66 Burger: WhatsApp desconectado há 2 dias", quando: "há 2 dias", tom: "atencao" },
];

function segmentoLabel(seg: string): string {
  return NICHOS[seg as Nicho]?.label ?? seg;
}

/** Pill de plano — "Órbita Completa" recebe a cor da marca; demais, neutro. */
function planoTom(plano: string) {
  return plano === "Órbita Completa" ? "primario" : "neutro";
}

function LinhaSaude({ conta }: { conta: ContaCliente }) {
  const ok = conta.saude === "ok";
  return (
    <div className="flex items-center gap-3 border-b border-hairline px-5 py-3 transition-colors hover:bg-elevated">
      <span
        aria-hidden="true"
        className="flex size-[34px] shrink-0 items-center justify-center rounded-pill text-[12px] font-semibold"
        style={{ background: `color-mix(in srgb, ${conta.cor} 15%, transparent)`, color: conta.cor }}
      >
        {conta.iniciais}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-semibold text-txt-primary">{conta.nome}</div>
        <div className="truncate text-[11px] text-txt-muted">
          {segmentoLabel(conta.segmento)} · {conta.usuarios} usuários
        </div>
      </div>
      <Badge tom={planoTom(conta.plano)}>{conta.plano}</Badge>
      <Badge tom={ok ? "sucesso" : conta.saude === "risco" ? "erro" : "atencao"} comDot>
        {ok ? "Saudável" : (conta.saudeMsg ?? "Requer atenção")}
      </Badge>
    </div>
  );
}

/**
 * Central Orbital · Visão geral. Guarda de papel no cliente (auth mockada
 * devolve o Dono): fora do papel "orbital" o Shell ja redirecionou p/ /painel.
 */
export function CentralVisaoGeral({
  contas,
  demandasAbertas,
}: {
  contas: readonly ContaCliente[];
  demandasAbertas: number;
}) {
  const { papel } = useSessao();
  if (papel !== "orbital") return null;

  const kpis = kpisDaAgencia(contas, demandasAbertas);

  return (
    <div className="mx-auto w-full max-w-[1280px] px-8 py-7">
      <header className="mb-6 motion-safe:animate-rise">
        <h1 className="font-display text-[32px] font-bold text-txt-primary">Central Orbital</h1>
        <p className="mt-1 text-[13px] text-txt-muted">
          Todas as contas de clientes da agência, em uma órbita só
        </p>
      </header>

      <div className="mb-4 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        {kpis.map((kpi, i) => (
          <Card
            key={kpi.label}
            className="flex flex-col gap-1 px-5 py-4.5 motion-safe:animate-rise"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <LabelCaps>{kpi.label}</LabelCaps>
            <div className="tabular font-display text-[28px] leading-none font-bold text-txt-primary">
              {kpi.valor}
            </div>
            <div className="text-[12px] text-txt-muted">{kpi.sub}</div>
          </Card>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card
          className="overflow-hidden p-0 motion-safe:animate-rise"
          style={{ animationDelay: "200ms" }}
        >
          <div className="border-b border-borda px-5 py-4">
            <CardTitulo>Saúde das contas</CardTitulo>
          </div>
          <ul>
            {contas.map((conta) => (
              <li key={conta.id}>
                <LinhaSaude conta={conta} />
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 motion-safe:animate-rise" style={{ animationDelay: "250ms" }}>
          <CardTitulo className="mb-3.5">Atividade nas contas</CardTitulo>
          <ul>
            {ATIVIDADE.map((item, i) => (
              <li key={i} className="flex items-start gap-3 border-b border-hairline py-2.5">
                <span
                  aria-hidden="true"
                  className={cn("mt-1.5 size-[9px] shrink-0 rounded-pill", COR_DOT[item.tom])}
                />
                <span className="flex-1 text-[12.5px] leading-snug text-txt-soft">{item.texto}</span>
                <span className="text-[10.5px] whitespace-nowrap text-txt-muted">{item.quando}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-4">
        <GraficoMrrAnos contas={contas} />
      </div>
    </div>
  );
}
