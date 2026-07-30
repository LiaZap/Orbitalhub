"use client";

import * as React from "react";

import { useSessao } from "@/components/providers/sessao-provider";
import { temPermissao } from "@/lib/auth/permissoes";
import {
  alertasAtivos,
  type AlertaOperacao,
  type Pedido,
  type PontoSemana,
  type Produto,
  type StatusSync,
} from "@/lib/mocks/vendas";
import { cn } from "@/lib/utils";
import { AbaPedidos } from "./aba-pedidos";
import { AbaProdutos } from "./aba-produtos";
import { AbaVisaoGeral } from "./aba-visao-geral";

export interface VendasClienteProps {
  pedidos: readonly Pedido[];
  produtosIniciais: readonly Produto[];
  faturamento: readonly PontoSemana[];
  alertas: readonly AlertaOperacao[];
}

const ABAS = [
  { chave: "visao", rotulo: "Visão geral" },
  { chave: "pedidos", rotulo: "Pedidos" },
  { chave: "produtos", rotulo: "Produtos" },
] as const;

type Aba = (typeof ABAS)[number]["chave"];

/**
 * Vendas & E-commerce — 3 sub-abas (design_handoff, tela 7).
 *
 * RBAC: o modulo e SO DO DONO. A page do servidor ja barrou o acesso, mas o
 * segmented "VER COMO" da topbar troca a persona em RUNTIME, sem recarregar a
 * rota: sem a re-checagem abaixo, um Gestor "visto como" continuaria enxergando
 * o faturamento por canal numa rota que ja estava aberta.
 */
export function VendasCliente({
  pedidos,
  produtosIniciais,
  faturamento,
  alertas,
}: VendasClienteProps) {
  const { sessao } = useSessao();
  const [aba, setAba] = React.useState<Aba>("visao");

  /**
   * Os produtos moram AQUI, nao dentro da aba: o alerta de divergencia da Visao
   * geral nasce do mesmo SKU. Se o estado ficasse na aba Produtos, sincronizar a
   * Blusa deixaria a Visao geral avisando de uma divergencia que ja nao existe.
   */
  const [produtos, setProdutos] = React.useState<readonly Produto[]>(produtosIniciais);

  const aoSincronizar = React.useCallback((sku: string, sync: StatusSync) => {
    setProdutos((atuais) => atuais.map((p) => (p.sku === sku ? { ...p, sync } : p)));
  }, []);

  const alertasVisiveis = React.useMemo(
    () => alertasAtivos(alertas, produtos),
    [alertas, produtos],
  );

  if (!temPermissao(sessao, "vendas:ver")) return null;

  return (
    <div className="mx-auto w-full max-w-[1280px] px-8 py-7">
      <header className="mb-4.5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">
            Vendas &amp; E-commerce
          </h1>
          <p className="mt-1 text-[13px] text-txt-muted">
            Todos os marketplaces em uma só tela · Nuvem Shop, Mercado Livre, Shopee e
            TikTok Shop
          </p>
        </div>

        <div className="flex gap-1.5" role="tablist" aria-label="Seções de Vendas">
          {ABAS.map((opcao) => {
            const ativa = aba === opcao.chave;
            return (
              <button
                key={opcao.chave}
                type="button"
                role="tab"
                id={`aba-${opcao.chave}`}
                aria-selected={ativa}
                aria-controls={`painel-${opcao.chave}`}
                onClick={() => setAba(opcao.chave)}
                className={cn(
                  "cursor-pointer rounded-pill border px-[13px] py-[5px] text-[11.5px] font-medium whitespace-nowrap",
                  "transition-colors duration-150 ease-out",
                  ativa
                    ? "border-primario/50 bg-primario/18 text-violet-soft"
                    : "border-borda bg-surface text-txt-muted hover:text-txt-primary",
                )}
              >
                {opcao.rotulo}
              </button>
            );
          })}
        </div>
      </header>

      <div
        role="tabpanel"
        id={`painel-${aba}`}
        aria-labelledby={`aba-${aba}`}
        tabIndex={-1}
        className="focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2"
      >
        {aba === "visao" && (
          <AbaVisaoGeral faturamento={faturamento} alertas={alertasVisiveis} />
        )}
        {aba === "pedidos" && <AbaPedidos pedidos={pedidos} />}
        {aba === "produtos" && (
          <AbaProdutos produtos={produtos} aoSincronizar={aoSincronizar} />
        )}
      </div>
    </div>
  );
}
