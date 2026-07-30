/**
 * Painel de Anuncios — dados de exemplo tipados (docs/regras-negocio.md, secao 4).
 *
 * COERENCIA SAGRADA — nada aqui e digitado duas vezes:
 *   - leads = 342 -> importado de painel.ts (SERIE_LEADS/TOTAL_LEADS). A soma dos
 *     leads das 4 campanhas (148 + 96 + 78 + 20) tambem da 342.
 *   - investimento = R$ 12.450 -> importado de painel.ts (INVESTIMENTO_MES). A soma
 *     do investimento das 4 campanhas (5.480 + 3.240 + 2.610 + 1.120) tambem da 12.450.
 *   - CPL = 12.450 / 342 = R$ 36,40 -> DERIVADO, nunca digitado.
 *   - CTR = 9.320 / 486.000 = 1,9% -> DERIVADO.
 *
 * Serie do grafico: o prototipo hi-fi usa uma serie diaria de investimento que soma
 * R$ 13.680 — o que CONTRADIZ o proprio KPI de R$ 12.450 dele. Como a coerencia e
 * inegociavel (a soma da serie TEM que ser o KPI), a serie foi reescalada preservando
 * a forma da curva do prototipo (mesmos picos e vales, arredondada a multiplos de 5)
 * ate somar exatamente 12.450. A serie de leads e a do Painel, intocada.
 *
 * Formatacao e sparkline NAO sao reescritas aqui: `moeda` mora em cobrancas.ts e
 * `caminhoSparkline` mora em equipe.ts (mesmo caminho que a Equipe ja desenha).
 * Duas copias da mesma formula e como as telas comecam a divergir.
 */
import { moeda } from "@/lib/mocks/cobrancas";
import { caminhoSparkline } from "@/lib/mocks/equipe";
import { INVESTIMENTO_MES, SERIE_LEADS, TOTAL_LEADS } from "@/lib/mocks/painel";

export { caminhoSparkline, moeda };

/* ------------------------------------------------------------------ *
 * Filtros
 * ------------------------------------------------------------------ */

export type Periodo = "7d" | "30d" | "custom";
export type Plataforma = "Meta" | "Google";

export const PLATAFORMAS: readonly Plataforma[] = ["Meta", "Google"];

/** Presets do modal de periodo personalizado (mesmos do prototipo). */
export interface PresetPeriodo {
  rotulo: string;
  de: string;
  ate: string;
}

export const PRESETS_PERIODO: readonly PresetPeriodo[] = [
  { rotulo: "Este mês", de: "01/07/2026", ate: "13/07/2026" },
  { rotulo: "Mês passado", de: "01/06/2026", ate: "30/06/2026" },
  { rotulo: "Últimos 90 dias", de: "14/04/2026", ate: "13/07/2026" },
];

export const PERIODO_PADRAO = { de: "01/07/2026", ate: "13/07/2026" } as const;

/** Valida formato E existencia da data (31/02 nao passa) — fronteira de entrada. */
export function dataValida(data: string): boolean {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data.trim());
  if (!partes) return false;

  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const ano = Number(partes[3]);

  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCDate() === dia && d.getUTCMonth() === mes - 1 && d.getUTCFullYear() === ano;
}

/** dd/mm/aaaa -> tempo em ms (UTC). So chamar depois de `dataValida`. */
function emMilissegundos(texto: string): number {
  const [dia = 0, mes = 0, ano = 0] = texto.trim().split("/").map(Number);
  return Date.UTC(ano, mes - 1, dia);
}

/** "de" nao pode ser depois de "ate". Devolve a mensagem de erro, ou null. */
export function erroDoPeriodo(de: string, ate: string): string | null {
  if (!dataValida(de)) return "Use o formato dia/mês/ano. Ex.: 01/07/2026";
  if (!dataValida(ate)) return "Use o formato dia/mês/ano. Ex.: 13/07/2026";
  if (emMilissegundos(de) > emMilissegundos(ate)) {
    return "A data inicial precisa vir antes da final.";
  }
  return null;
}

/* ------------------------------------------------------------------ *
 * Grafico Investimento x Leads
 * ------------------------------------------------------------------ */

/**
 * Investimento por dia nos ultimos 30 dias. A soma E 12.450 (= INVESTIMENTO_MES).
 * Nao alterar um ponto isolado sem recompor a soma.
 */
export const SERIE_INVESTIMENTO: readonly number[] = [
  345, 380, 365, 375, 355, 410, 380, 430, 390, 400, 375, 435, 410, 390, 420, 455, 430, 410, 435,
  430, 390, 455, 435, 410, 475, 455, 430, 490, 455, 435,
];

export interface PontoGrafico {
  dia: number;
  investimento: number;
  leads: number;
}

/** As duas series lado a lado, no formato que o Recharts consome. */
export const SERIE_INVESTIMENTO_X_LEADS: readonly PontoGrafico[] = SERIE_LEADS.map(
  (leads, dia) => ({
    dia,
    leads,
    investimento: SERIE_INVESTIMENTO[dia] ?? 0,
  }),
);

/* ------------------------------------------------------------------ *
 * KPIs — 7 cards, cada um com explicacao para leigo (design-system.md secao 7)
 * ------------------------------------------------------------------ */

/** Numeros brutos do mes. Investimento e leads NAO moram aqui: vem do Painel. */
export const IMPRESSOES = 486_000;
export const CLIQUES = 9_320;
/** Retorno sobre o investimento em anuncios. Nao e derivavel do faturamento total
 *  (nem toda venda vem de anuncio) — e o numero que a agencia apura na plataforma. */
export const ROAS = 4.2;

export const CPL = INVESTIMENTO_MES / TOTAL_LEADS; // 36,40
export const CTR = (CLIQUES / IMPRESSOES) * 100; // 1,9%

export interface KpiAnuncio {
  label: string;
  valor: string;
  /** Tooltip em pt-BR. Regra de ouro: um leigo tem que entender. */
  explicacao: string;
}

export const KPIS: readonly KpiAnuncio[] = [
  {
    label: "INVESTIMENTO",
    valor: moeda(INVESTIMENTO_MES),
    explicacao: "Quanto você gastou em anúncios no período selecionado.",
  },
  {
    label: "IMPRESSÕES",
    valor: `${(IMPRESSOES / 1000).toLocaleString("pt-BR")} mil`,
    explicacao: "Quantas vezes seus anúncios apareceram na tela de alguém.",
  },
  {
    label: "CLIQUES",
    valor: CLIQUES.toLocaleString("pt-BR"),
    explicacao: "Quantas vezes alguém clicou no seu anúncio para saber mais.",
  },
  {
    label: "CTR",
    valor: `${CTR.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`,
    explicacao:
      "Taxa de cliques: de cada 100 pessoas que viram o anúncio, quantas clicaram (cliques ÷ impressões).",
  },
  {
    label: "LEADS",
    valor: TOTAL_LEADS.toLocaleString("pt-BR"),
    explicacao: "Contatos novos que os anúncios trouxeram — pessoas interessadas para o time atender.",
  },
  {
    label: "CPL",
    valor: moedaComCentavos(CPL),
    explicacao: "Custo por lead: quanto custou, em média, cada contato novo (investimento ÷ leads).",
  },
  {
    label: "ROAS",
    valor: `${ROAS.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}x`,
    explicacao: `Retorno do investimento: cada R$ 1 investido em anúncios virou ${moeda(ROAS)} em vendas.`,
  },
];

/* ------------------------------------------------------------------ *
 * Campanhas — a soma bate com os KPIs (12.450 investidos, 342 leads)
 *
 * SEED-MIRROR: em runtime a tabela de campanhas vem do DB (`contas_campanhas`,
 * lida por `listarCampanhas(contaId)`). `LINHAS`/`CAMPANHAS` aqui são a
 * referência canônica que `scripts/seed-anuncios.mjs` espelha; `LINHAS` ainda
 * alimenta o texto do estrategista (FATIA_PRINCIPAL). NÃO religar a tela a
 * `CAMPANHAS`.
 * ------------------------------------------------------------------ */

export type StatusCampanha = "Ativa" | "Pausada";

export interface Campanha extends Record<string, unknown> {
  id: string;
  nome: string;
  status: StatusCampanha;
  /** Em reais. */
  investimento: number;
  /** Leads gerados pela campanha. */
  leads: number;
  /** Custo por lead — DERIVADO (investimento ÷ leads). */
  cpl: number;
  /** Ultimos 7 dias de resultado — vira a sparkline da linha. */
  tendencia: readonly number[];
}

interface LinhaCampanha {
  id: string;
  nome: string;
  status: StatusCampanha;
  investimento: number;
  leads: number;
  tendencia: readonly number[];
}

const LINHAS: readonly LinhaCampanha[] = [
  {
    id: "cmp-01",
    nome: "Coleção Inverno · Conversão",
    status: "Ativa",
    investimento: 5480,
    leads: 148,
    tendencia: [3, 4, 5, 5, 6, 7, 8],
  },
  {
    id: "cmp-02",
    nome: "Remarketing Julho",
    status: "Ativa",
    investimento: 3240,
    leads: 96,
    tendencia: [4, 5, 4, 6, 6, 7, 7],
  },
  {
    id: "cmp-03",
    nome: "Leads WhatsApp · Sempre-on",
    status: "Ativa",
    investimento: 2610,
    leads: 78,
    tendencia: [5, 5, 6, 5, 6, 6, 7],
  },
  {
    id: "cmp-04",
    nome: "Liquidação Junho",
    status: "Pausada",
    investimento: 1120,
    leads: 20,
    tendencia: [6, 5, 4, 3, 2, 1, 1],
  },
];

/** Ja ordenadas por investimento (maior primeiro), como o prototipo abre. */
export const CAMPANHAS: readonly Campanha[] = LINHAS.map((linha) => ({
  ...linha,
  cpl: linha.investimento / linha.leads,
})).sort((a, b) => b.investimento - a.investimento);

/** A campanha que levou a maior fatia da verba — base do resumo do estrategista. */
const PRINCIPAL = LINHAS.reduce((maior, linha) =>
  linha.investimento > maior.investimento ? linha : maior,
);

/** Fatia da verba do mes na campanha principal. DERIVADA: 5.480 / 12.450 = 44%. */
export const FATIA_PRINCIPAL = Math.round((PRINCIPAL.investimento / INVESTIMENTO_MES) * 100);

/* ------------------------------------------------------------------ *
 * Resumo do estrategista (texto humano, assinado)
 * ------------------------------------------------------------------ */

/**
 * O texto e MONTADO a partir dos mocks, nunca digitado.
 *
 * O prototipo escreve "concentramos 60% da verba" — e a propria tabela dele
 * desmente: a Colecao Inverno levou R$ 5.480 de R$ 12.450, ou seja 44%. O cliente
 * le a frase e confere a tabela logo abaixo. Entao a fatia (e o CPL) saem do dado,
 * e nao de um numero solto que envelhece na primeira vez que a verba mudar.
 */
export const RESUMO_ESTRATEGISTA = {
  autor: "Lucas Tavares",
  iniciais: "LT",
  cargo: "Gestor de tráfego",
  data: "12/07",
  texto:
    `Este mês concentramos ${FATIA_PRINCIPAL}% da verba na campanha Coleção Inverno, que virou a ` +
    `principal fonte de leads. O custo por lead caiu de R$ 41 para ${moedaComCentavos(CPL)}. ` +
    `Na próxima quinzena vamos escalar o remarketing e testar o novo carrossel assim que você aprovar.`,
} as const;

/* ------------------------------------------------------------------ *
 * Formatacao de custo por lead
 * ------------------------------------------------------------------ */

/**
 * Custo por lead SEMPRE com centavos: "R$ 36,40" / "R$ 56,00".
 *
 * `moeda()` corta os centavos do valor redondo ("R$ 12.450"), o que e certo para
 * um KPI mas ERRADO numa coluna de dinheiro: "R$ 56" ao lado de "R$ 33,75" fica
 * torto e foge do prototipo, que mostra "R$ 56,00".
 */
export function moedaComCentavos(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/* ------------------------------------------------------------------ *
 * Relatorio em PDF — service mockado com a assinatura do real
 * ------------------------------------------------------------------ */

/**
 * Contrato da geracao de relatorio. A implementacao real (pos-MVP) vira job de
 * fila (BullMQ) que renderiza o PDF e envia por e-mail — a MESMA assinatura,
 * entao a UI daqui nao muda (CLAUDE.md: integracao externa entra depois).
 */
export interface PedidoRelatorio {
  periodo: Periodo;
  plataforma: Plataforma;
  de: string;
  ate: string;
}

export interface ResultadoRelatorio {
  /** Para onde o PDF foi enviado quando ficar pronto. */
  enviadoPara: string;
}

export interface ServicoRelatorios {
  gerarPdf(pedido: PedidoRelatorio): Promise<ResultadoRelatorio>;
}

/** Mock: resolve depois de um respiro, para a UI exercitar o estado "gerando". */
export const relatoriosMock: ServicoRelatorios = {
  gerarPdf: () =>
    new Promise<ResultadoRelatorio>((resolver) => {
      setTimeout(() => resolver({ enviadoPara: "seu e-mail" }), 700);
    }),
};
