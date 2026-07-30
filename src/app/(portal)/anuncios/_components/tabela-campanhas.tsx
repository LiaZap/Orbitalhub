"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Tabela, type ColunaTabela } from "@/components/ui/tabela";
import { caminhoSparkline, moeda, moedaComCentavos, type Campanha } from "@/lib/mocks/anuncios";

export interface TabelaCampanhasProps {
  campanhas: readonly Campanha[];
}

/**
 * Mini-grafico dos ultimos 7 dias da campanha (80x24, traco 1.5px) — mesmo caminho
 * SVG que a Equipe desenha no ranking.
 *
 * A queda sai em `--text-muted`, nao em `--text-faint`: o traco e um objeto grafico
 * e precisa de 3:1 de contraste (WCAG 1.4.11 / AA). `--text-faint` sobre `--bg-surface`
 * da 2,9:1 — a linha da campanha pausada praticamente sumia.
 */
function Sparkline({ campanha }: { campanha: Campanha }) {
  const tendencia = campanha.tendencia;
  const subindo = (tendencia.at(-1) ?? 0) >= (tendencia[0] ?? 0);

  return (
    <svg
      viewBox="0 0 80 24"
      className="h-6 w-20"
      role="img"
      aria-label={`Últimos 7 dias: resultado ${subindo ? "em alta" : "em queda"}`}
    >
      <path
        d={caminhoSparkline(tendencia, 80, 24)}
        fill="none"
        stroke={subindo ? "var(--primario)" : "var(--text-muted)"}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Campanhas — tabela ORDENAVEL (investimento, leads e CPL), pill Ativa/Pausada e
 * sparkline da tendencia. Abre ordenada pelo maior investimento, como o prototipo.
 *
 * A ordenacao e do primitivo <Tabela>: a coluna aponta para a chave NUMERICA
 * (investimento, leads, cpl) e o `render` cuida da formatacao — ordenar por texto
 * "R$ 1.120" colocaria a menor campanha na frente da maior.
 */
export function TabelaCampanhas({ campanhas }: TabelaCampanhasProps) {
  const colunas = React.useMemo<readonly ColunaTabela<Campanha>[]>(
    () => [
      {
        chave: "nome",
        titulo: "Campanha",
        render: (c) => <span className="font-semibold text-txt-primary">{c.nome}</span>,
      },
      {
        chave: "status",
        titulo: "Status",
        render: (c) => (
          <Badge tom={c.status === "Ativa" ? "sucesso" : "neutro"} comDot>
            {c.status}
          </Badge>
        ),
      },
      {
        chave: "investimento",
        titulo: "Investimento",
        ordenavel: true,
        render: (c) => <span className="tabular">{moeda(c.investimento)}</span>,
      },
      {
        chave: "leads",
        titulo: "Resultados",
        ordenavel: true,
        render: (c) => <span className="tabular">{c.leads} leads</span>,
      },
      {
        chave: "cpl",
        titulo: "Custo por lead",
        ordenavel: true,
        render: (c) => <span className="tabular">{moedaComCentavos(c.cpl)}</span>,
      },
      {
        chave: "tendencia",
        titulo: "Tendência",
        render: (c) => <Sparkline campanha={c} />,
      },
    ],
    [],
  );

  return (
    <section
      className="mt-4 rounded-card border border-borda bg-surface motion-safe:animate-rise"
      style={{ animationDelay: "200ms" }}
      aria-labelledby="titulo-campanhas"
    >
      <h2
        id="titulo-campanhas"
        className="border-b border-borda px-5 py-4 font-display text-[17px] font-medium text-txt-primary"
      >
        Campanhas
      </h2>

      <Tabela
        colunas={colunas}
        itens={campanhas}
        chaveDe={(c) => c.id}
        vazio="Nenhuma campanha no ar neste período. Fale com a Orbital para colocar a próxima em órbita 🛰️"
        className="rounded-none border-0 bg-transparent"
      />
    </section>
  );
}
