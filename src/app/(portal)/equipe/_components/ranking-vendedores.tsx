"use client";

import { ArrowDown, ArrowUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardTitulo } from "@/components/ui/card";
import {
  caminhoSparkline,
  duracao,
  MELHOR_MAIOR,
  moeda,
  ordenarVendedores,
  posicaoPorVendas,
  precisaDeAtencao,
  type CampoOrdenavel,
  type Ordem,
  type Vendedor,
  type VendedorId,
} from "@/lib/mocks/equipe";
import { cn } from "@/lib/utils";
import { AvatarVendedor } from "./avatar-vendedor";

/** Mesma malha no cabecalho e nas linhas — as colunas nao podem desalinhar. */
const MALHA = "grid grid-cols-[2fr_1fr_1.2fr_1fr_1.2fr_90px] items-center gap-2 px-5";

interface Coluna {
  titulo: string;
  /** Sem campo = coluna nao ordenavel (Vendedor e Tendencia). */
  campo?: CampoOrdenavel;
}

const COLUNAS: readonly Coluna[] = [
  { titulo: "Vendedor" },
  { titulo: "Conversas", campo: "conversas" },
  { titulo: "1ª resposta", campo: "primeiraRespostaSegundos" },
  { titulo: "Conversões", campo: "conversoes" },
  { titulo: "Vendas no mês", campo: "vendas" },
  { titulo: "Tendência" },
];

export interface RankingVendedoresProps {
  vendedores: readonly Vendedor[];
  ordem: Ordem;
  onOrdenar: (campo: CampoOrdenavel) => void;
  selecionado: VendedorId | null;
  onSelecionar: (id: VendedorId) => void;
}

/**
 * Ranking ordenavel. Clicar num cabecalho reordena; clicar numa linha abre o
 * drill-down lateral. A POSICAO (e o anel dourado) e sempre por VENDAS —
 * reordenar por outra coluna nao promove ninguem a "1º lugar".
 */
export function RankingVendedores({
  vendedores,
  ordem,
  onOrdenar,
  selecionado,
  onSelecionar,
}: RankingVendedoresProps) {
  const linhas = ordenarVendedores(vendedores, ordem);

  return (
    <Card className="min-w-0 overflow-hidden p-0 motion-safe:animate-rise">
      <CardTitulo className="border-b border-borda px-5 py-4">Ranking de vendedores</CardTitulo>

      {vendedores.length === 0 ? (
        <p className="px-5 py-10 text-center text-[13px] text-txt-muted">
          Nenhum vendedor no time ainda. Convide alguém em Configurações para começar a
          medir o desempenho.
        </p>
      ) : (
        <>
          <div className={cn(MALHA, "border-b border-borda py-2.5")}>
            {COLUNAS.map((coluna) => {
              const ativa = coluna.campo === ordem.campo;
              // A seta mostra a direcao dos VALORES, nao a do "melhor": em
              // "1a resposta" o melhor primeiro e o MENOR tempo (seta pra cima).
              const decrescente =
                !!coluna.campo &&
                MELHOR_MAIOR[coluna.campo] === (ordem.sentido === "melhor");
              const Seta = decrescente ? ArrowDown : ArrowUp;

              if (!coluna.campo) {
                return (
                  <span
                    key={coluna.titulo}
                    className="text-[11px] font-medium tracking-[0.05em] text-txt-muted"
                  >
                    {coluna.titulo}
                  </span>
                );
              }

              // O leitor de tela nao ve a seta (aria-hidden): a ordem atual
              // precisa estar no proprio rotulo do botao.
              const estado = ativa
                ? ordem.sentido === "melhor"
                  ? " · ordenado com os melhores primeiro"
                  : " · ordenado com os piores primeiro"
                : "";

              return (
                <button
                  key={coluna.titulo}
                  type="button"
                  onClick={() => onOrdenar(coluna.campo as CampoOrdenavel)}
                  aria-label={`Ordenar por ${coluna.titulo}${estado}`}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1 rounded-controle text-left",
                    "text-[11px] font-medium tracking-[0.05em] transition-colors duration-150",
                    ativa ? "text-violet-soft" : "text-txt-muted hover:text-txt-primary",
                  )}
                >
                  {coluna.titulo}
                  {ativa && <Seta className="size-3" strokeWidth={1.5} aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <ul>
            {linhas.map((vendedor) => {
              const posicao = posicaoPorVendas(vendedores, vendedor.id);
              const ativo = selecionado === vendedor.id;
              const atrasado = precisaDeAtencao(vendedor);

              return (
                <li key={vendedor.id} className="border-b border-hairline last:border-0">
                  <button
                    type="button"
                    onClick={() => onSelecionar(vendedor.id)}
                    aria-expanded={ativo}
                    aria-label={`Ver desempenho de ${vendedor.nome}`}
                    className={cn(
                      MALHA,
                      "w-full cursor-pointer py-[11px] text-left",
                      "transition-colors duration-150 ease-out hover:bg-elevated",
                      ativo && "bg-elevated",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <AvatarVendedor vendedor={vendedor} ouro={posicao === 1} />
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-semibold text-txt-primary">
                          {vendedor.nome}
                        </span>
                        <span className="block text-[10.5px] text-txt-muted">
                          {posicao}º lugar
                        </span>
                      </span>
                    </span>

                    <span className="tabular text-[13px] text-txt-soft">
                      {vendedor.conversas}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <span className="tabular text-[13px] text-txt-soft">
                        {duracao(vendedor.primeiraRespostaSegundos)}
                      </span>
                      {atrasado && (
                        <Badge
                          tom="atencao"
                          title="Tempo de resposta acima do limite de 5 min"
                          className="px-2 py-px text-[9.5px]"
                        >
                          Atenção
                        </Badge>
                      )}
                    </span>

                    <span className="tabular text-[13px] text-txt-soft">
                      {vendedor.conversoes}
                    </span>

                    <span className="tabular text-[13px] font-semibold text-txt-primary">
                      {moeda(vendedor.vendas)}
                    </span>

                    <svg
                      viewBox="0 0 80 24"
                      className="h-6 w-20"
                      role="img"
                      aria-label={`Tendência dos últimos 7 dias de ${vendedor.nome}`}
                    >
                      <path
                        d={caminhoSparkline(vendedor.tendencia, 80, 24)}
                        fill="none"
                        stroke="var(--ciano)"
                        strokeWidth={1.5}
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Card>
  );
}
