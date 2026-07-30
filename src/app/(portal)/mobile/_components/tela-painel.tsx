"use client";

import { Bell, ChevronRight } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital } from "@/components/ui/anel-orbital";
import {
  AGENDA_HOJE,
  KPIS_VENDEDOR,
  PENDENCIAS,
  TRILHA_EM_ANDAMENTO,
  kpisDoPainel,
  type TomPendencia,
} from "@/lib/mocks/painel";
import { cn } from "@/lib/utils";
import { GraficoLeads } from "../../painel/_components/grafico-leads";
import { FrameCelular } from "./frame-celular";

/** Cor do ponto de cada pendência, por tom (mesma leitura do Painel). */
const DOT: Record<TomPendencia, string> = {
  atencao: "bg-atencao",
  primario: "bg-primario",
  informativo: "bg-ciano",
};

/**
 * Frame 1: Painel do cliente no celular.
 *
 * RBAC (docs/rbac.md): o Vendedor tem painel PESSOAL — nunca vê Faturamento,
 * investimento, leads da loja ou a fila de aprovação de criativos. Por isso o
 * corpo troca por papel, igual ao Painel real (painel-cliente -> painel-vendedor):
 * mostrar `kpisDoPainel` ao Vendedor vazaria o faturamento da loja.
 */
export function TelaPainel({ saudacao, data }: { saudacao: string; data: string }) {
  const { sessao, papel } = useSessao();
  const ehVendedor = papel === "vendedor";
  const kpis = ehVendedor ? KPIS_VENDEDOR : kpisDoPainel(papel);

  const header = (
    <div className="flex shrink-0 items-center justify-between px-[22px] pt-[22px]">
      <div className="flex items-center gap-2.5">
        <AnelOrbital tamanho={28}>
          <span className="text-[11px]">{sessao.conta.monograma}</span>
        </AnelOrbital>
        <span className="font-display text-[14px] font-bold text-txt-primary">
          {sessao.conta.nome}
        </span>
      </div>
      <Bell className="size-[18px] text-txt-muted" strokeWidth={1.5} aria-hidden="true" />
    </div>
  );

  return (
    <FrameCelular navAtivo="painel" header={header}>
      <div className="flex flex-col gap-3 px-[18px] pt-[18px] pb-2">
        <div>
          <div className="font-display text-[21px] font-bold text-txt-primary">
            {saudacao}, {sessao.usuario.nome} 👋
          </div>
          <p className="mt-0.5 text-[11.5px] text-txt-muted">{data}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-card border border-borda bg-surface p-3">
              <div className="text-[9.5px] font-medium tracking-[0.06em] text-txt-muted">
                {k.label}
              </div>
              <div className="mt-1 font-display text-[20px] font-bold tabular-nums text-txt-primary">
                {k.valor}
              </div>
              <div
                className={cn(
                  "mt-0.5 text-[10.5px] font-medium",
                  k.bom ? "text-sucesso" : "text-erro",
                )}
              >
                {k.delta}
              </div>
            </div>
          ))}
        </div>

        {ehVendedor ? (
          <>
            <div className="rounded-card border border-borda bg-surface p-3.5">
              <div className="mb-2.5 font-display text-[13.5px] font-medium text-txt-primary">
                Hoje
              </div>
              <ul className="flex flex-col gap-2.5">
                {AGENDA_HOJE.map((item) => (
                  <li key={item.hora} className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "size-[7px] shrink-0 rounded-pill",
                        item.tom === "primario" ? "bg-primario" : "bg-ciano",
                      )}
                    />
                    <span className="w-[34px] shrink-0 text-[11px] tabular-nums text-txt-muted">
                      {item.hora}
                    </span>
                    <span className="flex-1 text-[11.5px] leading-snug text-txt-soft">
                      {item.texto}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-card border border-borda bg-surface p-3.5">
              <div className="text-[9.5px] font-medium tracking-[0.06em] text-txt-muted">
                ORBITAL ACADEMY
              </div>
              <p className="mt-1.5 text-[13px] font-semibold text-txt-primary">
                {TRILHA_EM_ANDAMENTO.titulo}
              </p>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-pill bg-borda"
                role="progressbar"
                aria-valuenow={TRILHA_EM_ANDAMENTO.progresso}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Progresso da trilha ${TRILHA_EM_ANDAMENTO.titulo}`}
              >
                <div
                  className="h-full rounded-pill"
                  style={{ width: `${TRILHA_EM_ANDAMENTO.progresso}%`, background: "var(--gradiente-marca)" }}
                />
              </div>
              <p className="mt-2 text-[11px] text-txt-muted">{TRILHA_EM_ANDAMENTO.resumo}</p>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-card border border-borda bg-surface p-3.5">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-[13.5px] font-medium text-txt-primary">
                  Leads por dia
                </span>
                <span className="text-[10.5px] text-txt-muted">30 dias</span>
              </div>
              <div className="mt-2">
                <GraficoLeads altura={64} />
              </div>
            </div>

            <div className="rounded-card border border-borda bg-surface p-3.5">
              <div className="mb-2.5 font-display text-[13.5px] font-medium text-txt-primary">
                Aguardando sua ação
              </div>
              <div className="flex flex-col gap-1.5">
                {PENDENCIAS.map((p) => (
                  <div
                    key={p.texto}
                    className="flex items-center gap-2.5 rounded-controle bg-elevated px-3 py-2.5"
                  >
                    <span className={cn("size-1.5 shrink-0 rounded-pill", DOT[p.tom])} />
                    <span className="flex-1 text-[11.5px] leading-snug text-txt-soft">
                      {p.texto}
                    </span>
                    <ChevronRight
                      className="size-3 shrink-0 text-txt-muted"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </FrameCelular>
  );
}
