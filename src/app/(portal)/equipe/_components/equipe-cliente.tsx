"use client";

import * as React from "react";

import { useSessao } from "@/components/providers/sessao-provider";
import { CardKpi } from "@/components/ui/card-kpi";
import { useToast } from "@/components/ui/toast";
import { temPermissao } from "@/lib/auth/permissoes";
import {
  kpisDaEquipe,
  ORDEM_PADRAO,
  posicaoPorVendas,
  type CampoOrdenavel,
  type Ordem,
  type Vendedor,
  type VendedorId,
} from "@/lib/mocks/equipe";
import { cn } from "@/lib/utils";
import { DetalheVendedor } from "./detalhe-vendedor";
import { RankingVendedores } from "./ranking-vendedores";

/** Nome da coluna no toast — sem jargao: e o mesmo rotulo que o usuario ve. */
const ROTULO_COLUNA: Record<CampoOrdenavel, string> = {
  conversas: "Conversas",
  primeiraRespostaSegundos: "1ª resposta",
  conversoes: "Conversões",
  vendas: "Vendas no mês",
};

export interface EquipeClienteProps {
  vendedores: readonly Vendedor[];
}

/**
 * Equipe & Desempenho.
 *
 * RBAC: Dono e Gestor tem acesso TOTAL; o Vendedor nao ve o modulo. A page do
 * servidor ja barrou o acesso — este guard e a rede de seguranca da UI para o
 * segmented "VER COMO" da topbar, que troca a persona em RUNTIME sem recarregar
 * a pagina (esconder na UI nao e seguranca; as duas guardas sao obrigatorias).
 */
export function EquipeCliente({ vendedores }: EquipeClienteProps) {
  const { sessao } = useSessao();
  const { toast } = useToast();

  const [ordem, setOrdem] = React.useState<Ordem>(ORDEM_PADRAO);
  const [selecionado, setSelecionado] = React.useState<VendedorId | null>(null);

  // Guarda de RUNTIME: o segmented "VER COMO" da topbar troca a persona sem
  // recarregar a pagina, entao a checagem do servidor sozinha nao basta.
  if (!temPermissao(sessao, "equipe:ver")) return null;

  const kpis = kpisDaEquipe(vendedores);
  const vendedorAberto = vendedores.find((v) => v.id === selecionado) ?? null;

  /**
   * Mesmo campo = inverte o sentido. Campo novo = melhores no topo.
   * O toast e disparado no HANDLER (nunca dentro do updater do setState, que o
   * React pode executar duas vezes) — toda acao da tela avisa o que aconteceu.
   */
  function ordenar(campo: CampoOrdenavel) {
    const sentido: Ordem["sentido"] =
      ordem.campo === campo && ordem.sentido === "melhor" ? "pior" : "melhor";

    setOrdem({ campo, sentido });
    toast(
      `Ranking por ${ROTULO_COLUNA[campo]} · ${
        sentido === "melhor" ? "melhores primeiro" : "piores primeiro"
      }`,
      "primario",
    );
  }

  /** Clicar de novo no mesmo vendedor fecha o painel lateral. */
  function selecionar(id: VendedorId) {
    const vendedor = vendedores.find((v) => v.id === id);
    if (!vendedor) return;

    const fechando = selecionado === id;

    setSelecionado(fechando ? null : id);
    toast(
      fechando
        ? `Desempenho de ${vendedor.nome} fechado`
        : `Abrindo o desempenho de ${vendedor.nome}`,
      "primario",
    );
  }

  /** Fechar pelo X do painel lateral tambem avisa. */
  function fecharDetalhe() {
    if (vendedorAberto) toast(`Desempenho de ${vendedorAberto.nome} fechado`, "primario");
    setSelecionado(null);
  }

  return (
    <div className="mx-auto w-full max-w-[1280px] px-8 py-7">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">
            Equipe &amp; Desempenho
          </h1>
          <p className="mt-1 text-[13px] text-txt-muted">
            Julho vs. junho · dados do WhatsApp e das integrações de venda
          </p>
        </div>

        {/* Indicador do periodo dos numeros (nao e filtro: no prototipo tambem
            nao abre o mes anterior — nao ha dado historico para mostrar). */}
        <div className="flex gap-1.5" role="group" aria-label="Período dos números">
          <span className="rounded-pill border border-primario/50 bg-primario/18 px-3.5 py-[5px] text-[11.5px] font-medium text-violet-soft">
            Este mês
          </span>
          <span className="rounded-pill border border-borda bg-surface px-3.5 py-[5px] text-[11.5px] text-txt-muted">
            Mês anterior
          </span>
        </div>
      </header>

      <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {kpis.map((kpi, i) => (
          <CardKpi
            key={kpi.label}
            label={kpi.label}
            valor={kpi.valor}
            delta={kpi.delta}
            bom={kpi.bom}
            indice={i}
          />
        ))}
      </div>

      <div
        className={cn(
          "grid items-start gap-4",
          vendedorAberto ? "lg:grid-cols-[minmax(0,1.7fr)_330px]" : "grid-cols-1",
        )}
      >
        <RankingVendedores
          vendedores={vendedores}
          ordem={ordem}
          onOrdenar={ordenar}
          selecionado={selecionado}
          onSelecionar={selecionar}
        />

        {vendedorAberto && (
          <DetalheVendedor
            vendedor={vendedorAberto}
            primeiro={posicaoPorVendas(vendedores, vendedorAberto.id) === 1}
            onFechar={fecharDetalhe}
          />
        )}
      </div>
    </div>
  );
}
