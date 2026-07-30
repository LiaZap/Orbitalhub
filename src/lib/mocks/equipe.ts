/**
 * Equipe & Desempenho — dados de exemplo tipados (docs/regras-negocio.md).
 *
 * SEED-MIRROR + doc de coerencia. A FONTE UNICA das vendas atribuidas em RUNTIME
 * e a tabela `contas_vendedores` (DB), lida por `listarVendedores(contaId)`; a
 * Folha & Comissoes do Financeiro consome ESSA query pela `chave` (=vendedor_id),
 * nao este mock. `VENDEDORES`, `vendasAtribuidas()`, `TOTAL_VENDAS_ATRIBUIDAS` e
 * `CONVERSAS_ATENDIDAS` NAO tem consumidor vivo — sao a referencia canonica que
 * `scripts/seed-equipe.mjs` espelha. NAO religar a Folha/tela a estas consts
 * (recria a dupla fonte que a migracao eliminou).
 *
 * Invariantes (docs/regras-negocio.md secao 4) — nunca inventar numero solto:
 *   - Maria 16.480 · Joao 12.230 · Ana 10.230  -> comissoes da Folha
 *   - Soma = R$ 38.940 = KPI "VENDAS ATRIBUIDAS" desta tela
 *   - Conversas atendidas 186 = soma das conversas dos 3 vendedores
 *   - Tempo medio de 1a resposta "4min 12s" = o MESMO valor do KPI
 *     "1a RESPOSTA DO TIME" que o Gestor ve no Painel (src/lib/mocks/painel.ts)
 *   - Etiquetas do drill-down sao as mesmas de Conversas (Lead novo /
 *     Orcamento / Pos-venda)
 */
import { moeda } from "@/lib/mocks/cobrancas";
import {
  PRIMEIRA_RESPOSTA_DO_TIME,
  PRIMEIRA_RESPOSTA_DO_TIME_DELTA,
  type Kpi,
} from "@/lib/mocks/painel";

/** Formatador unico de R$ da base — nao duplicar (src/lib/mocks/cobrancas.ts). */
export { moeda };

export type VendedorId = "maria" | "joao" | "ana";

export interface Vendedor {
  id: VendedorId;
  nome: string;
  iniciais: string;
  /** Cor do avatar translucido. Sempre um token de cor da marca. */
  cor: string;
  /** Concordancia de genero em pt-BR ("Vendedora" / "Vendedor"). */
  funcao: string;
  /** Mes de entrada no time (ex.: "mar/2025"). */
  desde: string;
  /** Conversas atendidas no mes. */
  conversas: number;
  /** Tempo medio ate a 1a resposta, em segundos. Menor = melhor. */
  primeiraRespostaSegundos: number;
  /** Conversas que viraram venda. */
  conversoes: number;
  /** Vendas atribuidas no mes, em reais. INVARIANTE — alimenta a Folha. */
  vendas: number;
  /** Meta de vendas do mes, em reais. */
  meta: number;
  /** Serie da sparkline (7 pontos, ultimos 7 dias). */
  tendencia: readonly number[];
}

/**
 * Acima disto a 1a resposta ganha o selo ambar "Atencao" no ranking
 * (design_handoff/README.md, tela 9: "badge ambar se 1a resposta > 5min").
 */
export const LIMITE_PRIMEIRA_RESPOSTA_SEG = 300;

export const VENDEDORES: readonly Vendedor[] = [
  {
    id: "maria",
    nome: "Maria Santos",
    iniciais: "MS",
    cor: "var(--primario)",
    funcao: "Vendedora",
    desde: "mar/2025",
    conversas: 74,
    primeiraRespostaSegundos: 160,
    conversoes: 21,
    vendas: 16_480,
    meta: 20_000,
    tendencia: [3, 5, 4, 6, 7, 6, 8],
  },
  {
    id: "joao",
    nome: "João Pereira",
    iniciais: "JP",
    cor: "var(--ciano)",
    funcao: "Vendedor",
    desde: "mar/2025",
    conversas: 58,
    primeiraRespostaSegundos: 245,
    conversoes: 15,
    vendas: 12_230,
    meta: 18_000,
    tendencia: [4, 4, 5, 4, 6, 5, 6],
  },
  {
    id: "ana",
    nome: "Ana Lima",
    iniciais: "AL",
    cor: "var(--sucesso)",
    funcao: "Vendedora",
    desde: "mar/2025",
    conversas: 54,
    // 6min 30s: acima do limite de 5min -> unica linha com o selo "Atencao".
    primeiraRespostaSegundos: 390,
    conversoes: 12,
    vendas: 10_230,
    meta: 18_000,
    tendencia: [5, 4, 4, 3, 4, 5, 4],
  },
];

/* ------------------------------------------------------------------ *
 * Vendas atribuidas — CONTRATO COM O FINANCEIRO (Folha & Comissoes)
 * ------------------------------------------------------------------ */

export interface VendaAtribuida {
  id: VendedorId;
  nome: string;
  /** Em reais. Base do calculo da comissao (% configuravel: 3/5/7%). */
  vendas: number;
}

/** Seed-mirror dos valores canonicos. SEM consumidor em runtime: a Folha le as
 *  vendas de `contas_vendedores` via `listarVendedores` (ver a query da Folha). */
export function vendasAtribuidas(): readonly VendaAtribuida[] {
  return VENDEDORES.map(({ id, nome, vendas }) => ({ id, nome, vendas }));
}

/** R$ 38.940 = 16.480 + 12.230 + 10.230. */
export const TOTAL_VENDAS_ATRIBUIDAS = VENDEDORES.reduce((soma, v) => soma + v.vendas, 0);

/** Conversas atendidas pelo time no mes: 186 = 74 + 58 + 54. */
export const CONVERSAS_ATENDIDAS = VENDEDORES.reduce((soma, v) => soma + v.conversas, 0);

/**
 * Tempo medio de 1a resposta do time. NAO e a media aritmetica dos 3 (seria
 * 4min 25s): e a media ponderada pelo volume de conversas, ja consolidada.
 * MESMO numero do KPI "1a RESPOSTA DO TIME" do Painel do Gestor — por isso e
 * IMPORTADO de src/lib/mocks/painel.ts, nunca redigitado aqui.
 */
export const TEMPO_MEDIO_PRIMEIRA_RESPOSTA = PRIMEIRA_RESPOSTA_DO_TIME;

/** Taxa de conversao do mes inteiro (o ranking mostra so os 3 vendedores ativos). */
export const TAXA_DE_CONVERSAO = "23%";

/* ------------------------------------------------------------------ *
 * KPIs do topo — os 4 do prototipo hi-fi. Todos verdes: cair o tempo de
 * resposta e BOM, por isso "−18% ▲ melhor" tambem e positivo.
 * ------------------------------------------------------------------ */

/**
 * Os 4 KPIs do topo, calculados sobre a LISTA RECEBIDA (a que veio do servidor,
 * já filtrada pelo tenant) — assim editar um vendedor no banco move os totais.
 * "Conversas" e "Vendas atribuídas" são somas da lista; "Tempo médio de 1ª
 * resposta" (consolidado ponderado do Painel) e "Taxa de conversão" (mês inteiro)
 * NÃO são deriváveis das 3 linhas — seguem consts. Os deltas vs. mês anterior
 * são fixos (sem dado histórico), igual ao protótipo.
 */
export function kpisDaEquipe(vendedores: readonly Vendedor[]): readonly Kpi[] {
  const conversas = vendedores.reduce((soma, v) => soma + v.conversas, 0);
  const vendas = vendedores.reduce((soma, v) => soma + v.vendas, 0);

  return [
    { label: "CONVERSAS ATENDIDAS", valor: String(conversas), delta: "+14% ▲", bom: true },
    {
      label: "TEMPO MÉDIO DE 1ª RESPOSTA",
      valor: TEMPO_MEDIO_PRIMEIRA_RESPOSTA,
      delta: PRIMEIRA_RESPOSTA_DO_TIME_DELTA,
      bom: true,
    },
    { label: "TAXA DE CONVERSÃO", valor: TAXA_DE_CONVERSAO, delta: "+3pp ▲", bom: true },
    { label: "VENDAS ATRIBUÍDAS", valor: moeda(vendas), delta: "+11% ▲", bom: true },
  ];
}

/* ------------------------------------------------------------------ *
 * Drill-down do vendedor
 * ------------------------------------------------------------------ */

export const DIAS_DA_SEMANA: readonly string[] = [
  "seg",
  "ter",
  "qua",
  "qui",
  "sex",
  "sáb",
  "dom",
];

/**
 * Atendimentos por dia da semana. No prototipo a serie e a MESMA para os tres
 * vendedores (dado de exemplo do painel lateral) — quando a integracao real do
 * WhatsApp existir, passa a vir por vendedor. Mantida assim para nao inventar
 * numero que nao esta na fonte.
 */
export const ATENDIMENTOS_POR_DIA: readonly number[] = [12, 14, 11, 13, 16, 9, 6];

export const HORARIOS_DE_PICO: readonly string[] = ["11h–13h", "19h–21h"];

export interface EtiquetaFrequente {
  /** Mesmas etiquetas de Conversas (src/lib/mocks/conversas.ts). */
  etiqueta: string;
  /** Percentual das conversas do vendedor. Soma 100. */
  percentual: number;
}

export const ETIQUETAS_FREQUENTES: readonly EtiquetaFrequente[] = [
  { etiqueta: "Lead novo", percentual: 42 },
  { etiqueta: "Orçamento", percentual: 31 },
  { etiqueta: "Pós-venda", percentual: 27 },
];

/* ------------------------------------------------------------------ *
 * Derivacoes e formatacao
 * ------------------------------------------------------------------ */

/** 160 -> "2min 40s" · 245 -> "4min 05s" (segundos com dois digitos). */
export function duracao(segundos: number): string {
  const min = Math.floor(segundos / 60);
  const seg = segundos % 60;
  return `${min}min ${String(seg).padStart(2, "0")}s`;
}

/** % da meta batida. Maria 82% · Joao 68% · Ana 57%. */
export function percentualDaMeta(vendedor: Vendedor): number {
  return Math.round((vendedor.vendas / vendedor.meta) * 100);
}

/** "R$ 16.480 de R$ 20.000" — legenda do anel de progresso. */
export function legendaDaMeta(vendedor: Vendedor): string {
  return `${moeda(vendedor.vendas)} de ${moeda(vendedor.meta)}`;
}

/** Passou de 5 min ate a 1a resposta -> selo ambar "Atencao". */
export function precisaDeAtencao(vendedor: Vendedor): boolean {
  return vendedor.primeiraRespostaSegundos > LIMITE_PRIMEIRA_RESPOSTA_SEG;
}

/**
 * Posicao no ranking. E SEMPRE por vendas (Maria 1o, Joao 2o, Ana 3o) —
 * reordenar a tabela por outra coluna nao muda o "1º lugar" nem o anel dourado.
 *
 * Calcula sobre a LISTA RECEBIDA (a que veio do servidor, ja filtrada pelo
 * tenant da sessao) — nunca sobre a constante do modulo: com outro conjunto de
 * vendedores a posicao seria a de outra conta.
 */
export function posicaoPorVendas(
  vendedores: readonly Vendedor[],
  id: VendedorId,
): number {
  const ordenados = [...vendedores].sort((a, b) => b.vendas - a.vendas);
  return ordenados.findIndex((v) => v.id === id) + 1;
}

/** Colunas ordenaveis do ranking. `melhorMaior: false` = menos e melhor. */
export type CampoOrdenavel = "conversas" | "primeiraRespostaSegundos" | "conversoes" | "vendas";

export const MELHOR_MAIOR: Record<CampoOrdenavel, boolean> = {
  conversas: true,
  primeiraRespostaSegundos: false,
  conversoes: true,
  vendas: true,
};

export interface Ordem {
  campo: CampoOrdenavel;
  /** "melhor" = melhores no topo (padrao). "pior" = inverte. */
  sentido: "melhor" | "pior";
}

/** Ordem inicial do prototipo: maiores vendas primeiro. */
export const ORDEM_PADRAO: Ordem = { campo: "vendas", sentido: "melhor" };

export function ordenarVendedores(
  vendedores: readonly Vendedor[],
  ordem: Ordem,
): readonly Vendedor[] {
  const sinal = ordem.sentido === "melhor" ? -1 : 1;
  const inverte = MELHOR_MAIOR[ordem.campo] ? 1 : -1;

  return [...vendedores].sort(
    (a, b) => (a[ordem.campo] - b[ordem.campo]) * sinal * inverte,
  );
}

/**
 * Caminho SVG da sparkline (mesma formula do prototipo): serie normalizada
 * entre min e max, com 3px de folga em cima e embaixo.
 *
 * A caixa padrao 80x24 e a do prototipo — Equipe e Anuncios (que reexporta esta
 * funcao) desenham no mesmo tamanho. Uma formula so, para as telas nao divergirem.
 */
export function caminhoSparkline(
  valores: readonly number[],
  largura = 80,
  altura = 24,
): string {
  const max = Math.max(...valores);
  const min = Math.min(...valores);
  const amplitude = max - min || 1;
  const passo = largura / (valores.length - 1 || 1);

  const pontos = valores.map((valor, i) => {
    const x = (i * passo).toFixed(1);
    const y = (altura - 3 - ((valor - min) / amplitude) * (altura - 6)).toFixed(1);
    return `${x},${y}`;
  });

  return `M${pontos.join(" L")}`;
}
