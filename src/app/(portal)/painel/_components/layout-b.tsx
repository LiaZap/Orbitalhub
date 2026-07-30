import { Card, CardTitulo, LabelCaps } from "@/components/ui/card";
import { CartaoEntregas } from "./cartao-entregas";
import { CartaoPendencias } from "./cartao-pendencias";
import { GraficoLeads } from "./grafico-leads";
import type { Kpi, Pendencia } from "@/lib/mocks/painel";

/**
 * Layout B — numero-heroi: faturamento em 58px com o gradiente verde->ciano
 * (background-clip:text). E o UNICO gradiente-heroi da tela.
 */
export function LayoutB({ kpis, pendencias }: { kpis: readonly Kpi[]; pendencias: readonly Pendencia[] }) {
  const mini = kpis.slice(0, 3);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="flex flex-col justify-center p-7 motion-safe:animate-rise">
          <LabelCaps className="text-[12px]">Faturamento do mês</LabelCaps>
          <div
            className="tabular my-1.5 font-display text-[58px] leading-[1.1] font-bold"
            style={{
              background: "var(--gradiente-faturamento)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              color: "transparent",
            }}
          >
            R$ 86.320
          </div>
          <p className="text-[13.5px] font-semibold text-sucesso">
            +9% ▲{" "}
            <span className="font-normal text-txt-muted">
              vs. junho · meta do mês: R$ 95.000
            </span>
          </p>
        </Card>

        <div className="flex flex-col gap-3">
          {mini.map((kpi, i) => (
            <Card
              key={kpi.label}
              className="flex flex-1 items-center gap-2.5 px-4.5 py-3.5 motion-safe:animate-rise"
              style={{ animationDelay: `${i * 50 + 80}ms` }}
            >
              <div className="flex-1">
                <LabelCaps className="text-[11px]">{kpi.label}</LabelCaps>
                <div className="tabular font-display text-[22px] font-bold text-txt-primary">
                  {kpi.valor}
                </div>
              </div>
              <span className={kpi.bom ? "text-[12.5px] font-semibold text-sucesso" : "text-[12.5px] font-semibold text-erro"}>
                {kpi.delta}
              </span>
            </Card>
          ))}
        </div>
      </div>

      <Card className="p-5 motion-safe:animate-rise" style={{ animationDelay: "150ms" }}>
        <div className="flex items-baseline justify-between">
          <CardTitulo>Leads por dia</CardTitulo>
          <span className="text-[12px] text-txt-muted">Últimos 30 dias</span>
        </div>
        <div className="mt-2.5">
          <GraficoLeads altura={150} />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="motion-safe:animate-rise" style={{ animationDelay: "200ms" }}>
          <CartaoPendencias grade pendencias={pendencias} />
        </div>
        <div className="motion-safe:animate-rise" style={{ animationDelay: "250ms" }}>
          <CartaoEntregas compacto />
        </div>
      </div>
    </div>
  );
}
