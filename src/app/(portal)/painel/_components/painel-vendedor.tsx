import Link from "next/link";

import { Card, CardTitulo, LabelCaps } from "@/components/ui/card";
import { CardKpi } from "@/components/ui/card-kpi";
import { Badge } from "@/components/ui/badge";
import { conversasDe, type Conversa } from "@/lib/mocks/conversas";
import { AGENDA_HOJE, KPIS_VENDEDOR, TRILHA_EM_ANDAMENTO } from "@/lib/mocks/painel";
import { cn } from "@/lib/utils";

const TOM_ETIQUETA = {
  "Lead novo": "informativo",
  Orçamento: "primario",
  "Pós-venda": "sucesso",
} as const;

/**
 * Painel do Vendedor (docs/rbac.md): so os PROPRIOS numeros, so as PROPRIAS
 * conversas e a PROPRIA agenda. Sem faturamento da loja, sem seletor de layout.
 */
export function PainelVendedor({ nome }: { nome: string }) {
  const minhasConversas = conversasDe("Maria Santos");

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        {KPIS_VENDEDOR.map((kpi, i) => (
          <CardKpi
            key={kpi.label}
            label={kpi.label}
            valor={kpi.valor}
            delta={kpi.delta}
            bom={kpi.bom}
            comparacao=""
            indice={i}
          />
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5 motion-safe:animate-rise" style={{ animationDelay: "200ms" }}>
          <div className="mb-3 flex items-baseline justify-between">
            <CardTitulo>Minhas conversas em aberto</CardTitulo>
            <Link href="/conversas" className="text-[12.5px] text-primario hover:text-ciano">
              Ver todas
            </Link>
          </div>

          {minhasConversas.length === 0 ? (
            <p className="py-6 text-center text-[13px] text-txt-muted">
              Nenhuma conversa em aberto. Tudo respondido 🛰️
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {minhasConversas.map((conversa) => (
                <ItemConversa key={conversa.id} conversa={conversa} />
              ))}
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="p-5 motion-safe:animate-rise" style={{ animationDelay: "250ms" }}>
            <CardTitulo className="mb-3">Hoje</CardTitulo>
            <ul className="flex flex-col gap-2.5">
              {AGENDA_HOJE.map((item) => (
                <li key={item.hora} className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "size-[9px] shrink-0 rounded-pill",
                      item.tom === "primario" ? "bg-primario" : "bg-ciano",
                    )}
                  />
                  <span className="tabular w-[38px] text-[12.5px] text-txt-muted">{item.hora}</span>
                  <span className="flex-1 text-[13px]">{item.texto}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5 motion-safe:animate-rise" style={{ animationDelay: "300ms" }}>
            <LabelCaps className="text-[11.5px]">Orbital Academy</LabelCaps>
            <p className="my-1.5 text-[14px] font-semibold text-txt-primary">
              {TRILHA_EM_ANDAMENTO.titulo}
            </p>
            <div
              className="h-1.5 overflow-hidden rounded-pill bg-borda"
              role="progressbar"
              aria-valuenow={TRILHA_EM_ANDAMENTO.progresso}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progresso da trilha ${TRILHA_EM_ANDAMENTO.titulo}`}
            >
              <div
                className="h-full rounded-pill"
                style={{
                  width: `${TRILHA_EM_ANDAMENTO.progresso}%`,
                  background: "var(--gradiente-marca)",
                }}
              />
            </div>
            <p className="mt-2 text-[12px] text-txt-muted">{TRILHA_EM_ANDAMENTO.resumo}</p>
          </Card>
        </div>
      </div>

      <p className="sr-only">Painel pessoal de {nome}</p>
    </div>
  );
}

function ItemConversa({ conversa }: { conversa: Conversa }) {
  return (
    <Link
      href="/conversas"
      className={cn(
        "flex items-center gap-3 rounded-controle border border-transparent bg-elevated px-3 py-3",
        "transition-colors duration-150 ease-out hover:border-primario/40",
      )}
    >
      <span
        className="flex size-[34px] shrink-0 items-center justify-center rounded-pill text-[12px] font-semibold"
        style={{ background: `color-mix(in srgb, ${conversa.cor} 15%, transparent)`, color: conversa.cor }}
      >
        {conversa.iniciais}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold text-txt-primary">{conversa.nome}</span>
        <span className="block truncate text-[12px] text-txt-muted">{conversa.previa}</span>
      </span>

      <Badge tom={TOM_ETIQUETA[conversa.etiqueta]}>{conversa.etiqueta}</Badge>
    </Link>
  );
}
