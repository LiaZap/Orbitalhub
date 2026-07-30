"use client";

import * as React from "react";
import { FileDown, Loader2 } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { Botao } from "@/components/ui/button";
import { Card, CardTitulo } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { temPermissao } from "@/lib/auth/permissoes";
import {
  PERIODO_PADRAO,
  relatoriosMock,
  type Campanha,
  type KpiAnuncio,
  type Periodo,
  type Plataforma,
} from "@/lib/mocks/anuncios";
import { FiltrosAnuncios } from "./filtros-anuncios";
import {
  EixoGrafico,
  GraficoInvestimentoLeads,
  LegendaGrafico,
} from "./grafico-investimento-leads";
import { KpiExplicado } from "./kpi-explicado";
import { ModalPeriodo } from "./modal-periodo";
import { ResumoEstrategista } from "./resumo-estrategista";
import { TabelaCampanhas } from "./tabela-campanhas";

export interface AnunciosClienteProps {
  kpis: readonly KpiAnuncio[];
  campanhas: readonly Campanha[];
}

/**
 * Painel de Anuncios.
 *
 * RBAC: modulo do DONO (docs/rbac.md). O page.tsx (server) ja barrou quem nao pode,
 * mas o segmented "VER COMO" da topbar troca a persona em TEMPO DE EXECUCAO, sem
 * recarregar a rota — por isso a tela re-checa o papel da sessao do cliente. As duas
 * guardas sao obrigatorias; esconder na UI nunca e a seguranca.
 *
 * Os numeros sao os do MES (mock unico e coerente com o Painel). Trocar periodo ou
 * plataforma muda o recorte selecionado e avisa por toast — quando a Meta Ads API
 * entrar, e este estado que vira parametro da consulta; a UI daqui nao muda.
 */
export function AnunciosCliente({ kpis, campanhas }: AnunciosClienteProps) {
  const { sessao } = useSessao();
  const { toast } = useToast();

  const [periodo, setPeriodo] = React.useState<Periodo>("30d");
  const [plataforma, setPlataforma] = React.useState<Plataforma>("Meta");
  const [intervalo, setIntervalo] = React.useState<{ de: string; ate: string } | null>(null);
  const [modalAberto, setModalAberto] = React.useState(false);
  const [gerando, setGerando] = React.useState(false);

  if (!temPermissao(sessao, "anuncios:ver")) return null;

  function trocarPeriodo(novo: Periodo) {
    setPeriodo(novo);
    toast(novo === "7d" ? "Mostrando os últimos 7 dias" : "Mostrando os últimos 30 dias");
  }

  function trocarPlataforma(nova: Plataforma) {
    setPlataforma(nova);
    toast(`Mostrando os anúncios do ${nova} Ads`);
  }

  function aplicarPeriodo(de: string, ate: string) {
    setIntervalo({ de, ate });
    setPeriodo("custom");
    setModalAberto(false);
    toast(`Período aplicado: ${de} a ${ate}`, "sucesso");
  }

  async function exportar() {
    setGerando(true);
    try {
      const { enviadoPara } = await relatoriosMock.gerarPdf({
        periodo,
        plataforma,
        de: intervalo?.de ?? PERIODO_PADRAO.de,
        ate: intervalo?.ate ?? PERIODO_PADRAO.ate,
      });
      toast(`Relatório gerado · o PDF foi enviado para ${enviadoPara}`, "sucesso");
    } catch {
      toast("Não foi possível gerar o relatório. Tente de novo.", "erro");
    } finally {
      setGerando(false);
    }
  }

  const rotuloPersonalizado = intervalo
    ? `${intervalo.de.slice(0, 5)} – ${intervalo.ate.slice(0, 5)}`
    : null;

  return (
    <div className="mx-auto w-full max-w-[1280px] px-8 py-7">
      <header className="mb-4.5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">
            Painel de Anúncios
          </h1>
          <p className="mt-1 text-[13px] text-txt-muted">
            Performance do tráfego pago, explicada sem jargão · passe o mouse em cada número
          </p>
        </div>

        <Botao variante="secundario" onClick={exportar} disabled={gerando}>
          {gerando ? (
            <Loader2 strokeWidth={1.5} aria-hidden="true" className="motion-safe:animate-spin" />
          ) : (
            <FileDown strokeWidth={1.5} aria-hidden="true" />
          )}
          {gerando ? "Gerando relatório…" : "Exportar relatório (PDF)"}
        </Botao>
      </header>

      <FiltrosAnuncios
        periodo={periodo}
        plataforma={plataforma}
        rotuloPersonalizado={rotuloPersonalizado}
        onPeriodo={trocarPeriodo}
        onPlataforma={trocarPlataforma}
        onAbrirPeriodo={() => setModalAberto(true)}
      />

      <section
        aria-label="Números do período"
        className="grid grid-cols-[repeat(auto-fit,minmax(148px,1fr))] gap-3"
      >
        {kpis.map((kpi, i) => (
          <KpiExplicado
            key={kpi.label}
            kpi={kpi}
            indice={i}
            aDireita={i >= kpis.length - 2}
          />
        ))}
      </section>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <Card
          className="p-5 motion-safe:animate-rise"
          style={{ animationDelay: "100ms" }}
          aria-labelledby="titulo-grafico"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <CardTitulo id="titulo-grafico">Investimento × Leads</CardTitulo>
            <LegendaGrafico />
          </div>

          <div className="mt-3">
            <GraficoInvestimentoLeads />
          </div>

          <EixoGrafico />
        </Card>

        <ResumoEstrategista />
      </div>

      <TabelaCampanhas campanhas={campanhas} />

      {/* Montado so quando abre: cada abertura comeca do intervalo aplicado, sem
          herdar o que foi digitado e descartado antes. */}
      {modalAberto && (
        <ModalPeriodo
          aberto
          onFechar={() => setModalAberto(false)}
          de={intervalo?.de ?? PERIODO_PADRAO.de}
          ate={intervalo?.ate ?? PERIODO_PADRAO.ate}
          aoAplicar={aplicarPeriodo}
        />
      )}
    </div>
  );
}
