import { Card, CardTitulo } from "@/components/ui/card";
import { CardKpi } from "@/components/ui/card-kpi";
import { CartaoAtividade } from "./cartao-atividade";
import { CartaoEntregas } from "./cartao-entregas";
import { CartaoPendencias } from "./cartao-pendencias";
import { GraficoDispersao } from "./grafico-dispersao";
import { GraficoFaturamento } from "./grafico-faturamento";
import { EixoLeads, GraficoLeads } from "./grafico-leads";
import type { Kpi, Pendencia } from "@/lib/mocks/painel";

/** Layout A — o padrao do brief, enriquecido com sparklines nos KPIs e o card de faturamento. */
export function LayoutA({ kpis, pendencias }: { kpis: readonly Kpi[]; pendencias: readonly Pendencia[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        {kpis.map((kpi, i) => (
          <CardKpi
            key={kpi.label}
            label={kpi.label}
            valor={kpi.valor}
            delta={kpi.delta}
            bom={kpi.bom}
            heroi={kpi.heroi}
            serie={kpi.serie}
            indice={i}
          />
        ))}
      </div>

      <div className="grid items-stretch gap-4 lg:grid-cols-[2fr_1fr]">
        <Card className="p-5 motion-safe:animate-rise" style={{ animationDelay: "200ms" }}>
          <div className="flex items-baseline justify-between">
            <CardTitulo>Leads por dia</CardTitulo>
            <span className="text-[12px] text-txt-muted">Últimos 30 dias</span>
          </div>
          <div className="mt-3">
            <GraficoLeads altura={190} />
            <EixoLeads />
          </div>
        </Card>

        <div className="motion-safe:animate-rise" style={{ animationDelay: "250ms" }}>
          <CartaoPendencias pendencias={pendencias} />
        </div>
      </div>

      <div className="grid items-stretch gap-4 lg:grid-cols-[2fr_1fr]">
        <GraficoFaturamento />
        <div className="motion-safe:animate-rise" style={{ animationDelay: "350ms" }}>
          <CartaoEntregas />
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <GraficoDispersao />
        <div className="motion-safe:animate-rise" style={{ animationDelay: "400ms" }}>
          <CartaoAtividade />
        </div>
      </div>
    </div>
  );
}
