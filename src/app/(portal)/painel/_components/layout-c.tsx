import { Card, CardTitulo, LabelCaps } from "@/components/ui/card";
import { CartaoAtividade } from "./cartao-atividade";
import { CartaoEntregas } from "./cartao-entregas";
import { CartaoPendencias } from "./cartao-pendencias";
import { GraficoLeads } from "./grafico-leads";
import { cn } from "@/lib/utils";
import type { Kpi, Pendencia } from "@/lib/mocks/painel";

/** Layout C — denso: KPIs em linha, tudo mais compacto. */
export function LayoutC({ kpis, pendencias }: { kpis: readonly Kpi[]; pendencias: readonly Pendencia[] }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(190px,1fr))]">
        {kpis.map((kpi, i) => (
          <Card
            key={kpi.label}
            className="flex items-center gap-2 px-4 py-3 motion-safe:animate-rise"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex-1">
              <LabelCaps className="text-[10.5px]">{kpi.label}</LabelCaps>
              <div className="tabular font-display text-[24px] font-bold text-txt-primary">
                {kpi.valor}
              </div>
            </div>
            <span
              className={cn(
                "text-[12.5px] font-semibold whitespace-nowrap",
                kpi.bom ? "text-sucesso" : "text-erro",
              )}
            >
              {kpi.delta}
            </span>
          </Card>
        ))}
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-[1.7fr_1fr]">
        <div className="flex flex-col gap-3">
          <Card className="p-4 motion-safe:animate-rise" style={{ animationDelay: "150ms" }}>
            <div className="flex items-baseline justify-between">
              <CardTitulo className="text-[15px]">Leads por dia</CardTitulo>
              <span className="text-[11.5px] text-txt-muted">30 dias</span>
            </div>
            <div className="mt-2">
              <GraficoLeads altura={130} />
            </div>
          </Card>

          <div className="motion-safe:animate-rise" style={{ animationDelay: "200ms" }}>
            <CartaoAtividade denso />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="motion-safe:animate-rise" style={{ animationDelay: "250ms" }}>
            <CartaoPendencias denso pendencias={pendencias} />
          </div>
          <div className="motion-safe:animate-rise" style={{ animationDelay: "300ms" }}>
            <CartaoEntregas compacto />
          </div>
        </div>
      </div>
    </div>
  );
}
