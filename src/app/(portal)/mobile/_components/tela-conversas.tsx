"use client";

import { Search } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { Badge } from "@/components/ui/badge";
import {
  CONVERSAS,
  conversasVisiveis,
  filtrosDoPapel,
  type EtiquetaConversa,
} from "@/lib/mocks/conversas";
import { cn } from "@/lib/utils";
import { FrameCelular } from "./frame-celular";

/** Etiquetas: Lead novo = ciano · Orçamento = azul · Pós-venda = verde. */
const TOM_ETIQUETA: Record<EtiquetaConversa, "informativo" | "primario" | "sucesso"> = {
  "Lead novo": "informativo",
  Orçamento: "primario",
  "Pós-venda": "sucesso",
};

/**
 * Frame 3: fila de conversas do WhatsApp no celular.
 *
 * RBAC (docs/rbac.md): o Vendedor só vê as PRÓPRIAS conversas + as não
 * atribuídas — nunca as de outro atendente. Por isso a lista e os filtros
 * saem de `conversasVisiveis`/`filtrosDoPapel`, igual à tela de Conversas real.
 * Mostrar `CONVERSAS` inteiro vazaria conversas de outros atendentes.
 */
export function TelaConversas() {
  const { papel } = useSessao();
  const visiveis = conversasVisiveis(papel, CONVERSAS).slice(0, 5);
  const filtros = filtrosDoPapel(papel);

  const header = (
    <div className="shrink-0 px-5 pt-[22px]">
      <div className="flex items-center justify-between">
        <div className="font-display text-[21px] font-bold text-txt-primary">Conversas</div>
        <Badge tom="sucesso" comDot className="text-[10px]">
          Conectado
        </Badge>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-controle border border-borda bg-surface px-3 py-2 text-txt-muted">
        <Search className="size-[13px] shrink-0" strokeWidth={1.5} aria-hidden="true" />
        <span className="text-[12px]">Buscar conversa…</span>
      </div>
      <div className="mt-2.5 flex gap-1.5">
        {filtros.map((f, i) => (
          <span
            key={f.chave}
            className={cn(
              "rounded-pill px-3 py-1 text-[10.5px]",
              i === 0
                ? "border border-primario/50 bg-primario/15 font-medium text-violet-soft"
                : "border border-borda bg-surface text-txt-muted",
            )}
          >
            {f.rotulo}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <FrameCelular navAtivo="conversas" header={header}>
      <ul className="flex flex-col gap-0.5 px-3 pt-2.5 pb-2">
        {visiveis.map((c) => (
          <li
            key={c.id}
            className="flex min-h-[44px] items-center gap-2.5 rounded-controle px-2.5 py-2.5 hover:bg-elevated"
          >
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-pill text-[12px] font-semibold"
              style={{
                backgroundColor: `color-mix(in srgb, ${c.cor} 15%, transparent)`,
                color: c.cor,
              }}
            >
              {c.iniciais}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-1.5">
                <span className="truncate text-[13px] font-semibold text-txt-primary">{c.nome}</span>
                <span className="shrink-0 text-[10px] text-txt-muted">{c.hora}</span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="flex-1 truncate text-[11.5px] text-txt-muted">{c.previa}</span>
                {c.naoLidas > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-pill bg-primario px-1 text-[9.5px] font-semibold text-sobre-solido">
                    {c.naoLidas}
                  </span>
                )}
              </div>
              <div className="mt-1">
                <Badge tom={TOM_ETIQUETA[c.etiqueta]} className="px-2 py-[1px] text-[10px]">
                  {c.etiqueta}
                </Badge>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </FrameCelular>
  );
}
