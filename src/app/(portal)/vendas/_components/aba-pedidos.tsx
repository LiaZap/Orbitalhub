"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Tabela, type ColunaTabela } from "@/components/ui/tabela";
import {
  FILTROS_CANAL,
  FILTRO_TODOS,
  TOM_CANAL,
  TOM_STATUS_PEDIDO,
  filtrarPedidos,
  preco,
  type FiltroCanal,
  type Pedido,
} from "@/lib/mocks/vendas";
import { cn } from "@/lib/utils";

export interface AbaPedidosProps {
  pedidos: readonly Pedido[];
}

/**
 * Sub-aba "Pedidos": fila unificada dos 4 marketplaces, com badge do canal e
 * filtro por canal (design_handoff, tela 7).
 *
 * O recorte e DERIVADO do filtro, nunca copiado para o estado — estado copiado
 * envelhece e a lista para de acompanhar o filtro.
 */
export function AbaPedidos({ pedidos }: AbaPedidosProps) {
  const [filtro, setFiltro] = React.useState<FiltroCanal>(FILTRO_TODOS);

  const listados = React.useMemo(() => filtrarPedidos(pedidos, filtro), [pedidos, filtro]);

  const colunas: readonly ColunaTabela<Pedido>[] = [
    {
      chave: "numero",
      titulo: "Pedido",
      ordenavel: true,
      render: (p) => (
        <span className="tabular font-semibold text-txt-primary">{p.numero}</span>
      ),
    },
    {
      chave: "canal",
      titulo: "Canal",
      ordenavel: true,
      render: (p) => <Badge tom={TOM_CANAL[p.canal]}>{p.canal}</Badge>,
    },
    {
      chave: "cliente",
      titulo: "Cliente",
      ordenavel: true,
      render: (p) => <span className="text-txt-primary">{p.cliente}</span>,
    },
    {
      chave: "valor",
      titulo: "Valor",
      ordenavel: true,
      render: (p) => <span className="tabular text-txt-primary">{preco(p.valor)}</span>,
    },
    {
      chave: "status",
      titulo: "Status",
      ordenavel: true,
      render: (p) => <Badge tom={TOM_STATUS_PEDIDO[p.status]}>{p.status}</Badge>,
    },
    {
      chave: "data",
      titulo: "Data",
      render: (p) => <span className="text-[12px] text-txt-muted">{p.data}</span>,
    },
  ];

  return (
    <>
      <div
        className="mb-3.5 flex flex-wrap gap-1.5"
        role="group"
        aria-label="Filtrar pedidos por canal de venda"
      >
        {FILTROS_CANAL.map((opcao) => {
          const ativo = filtro === opcao;
          return (
            <button
              key={opcao}
              type="button"
              onClick={() => setFiltro(opcao)}
              aria-pressed={ativo}
              className={cn(
                "cursor-pointer rounded-pill border px-[13px] py-[5px] text-[11.5px] font-medium whitespace-nowrap",
                "transition-colors duration-150 ease-out",
                ativo
                  ? "border-primario/50 bg-primario/18 text-violet-soft"
                  : "border-borda bg-surface text-txt-muted hover:text-txt-primary",
              )}
            >
              {opcao}
            </button>
          );
        })}
      </div>

      <Tabela
        colunas={colunas}
        itens={listados}
        chaveDe={(p) => p.numero}
        vazio={
          filtro === FILTRO_TODOS
            ? "Nenhum pedido por aqui ainda. Assim que uma venda cair, ela aparece nesta lista."
            : `Nenhum pedido em ${filtro} neste período.`
        }
        className="motion-safe:animate-rise"
      />
    </>
  );
}
