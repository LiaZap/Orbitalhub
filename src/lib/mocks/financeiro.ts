/**
 * Financeiro — fachada dos mocks da tela e o unico lugar que FECHA a conta do mes.
 *
 * A tela importa so daqui (`@/lib/mocks/financeiro`). Os dados vivem em modulos
 * coesos por aba — base (empresas/lojas), contas, folha e notas — para respeitar
 * o limite de 500 linhas por arquivo.
 *
 * COERENCIA SAGRADA (docs/regras-negocio.md, secao 4) — nada aqui e inventado:
 *   - Entradas = 86.320 = 24.900 (Pinheiros) + 61.420 (Online) = FATURAMENTO_MES
 *   - Marketing = 12.450 = INVESTIMENTO_MES do Painel (fatura do Meta Ads)
 *   - Saldo em caixa = soma dos saldos bancarios (manuais) das empresas
 *   - Folha e comissoes derivam das vendas atribuidas da Equipe
 *   - Saidas = custos + marketing + folha + fixas · Resultado = entradas − saidas
 *
 * Trocar o % de comissao (3/5/7) ou o seletor de loja recalcula TUDO: KPIs,
 * grafico, DRE e folha saem todos de `resumoDoMes`.
 */
import {
  FATURAMENTO_POR_LOJA,
  moeda,
  saldoEmCaixa,
  somaPorLoja,
  TODAS,
  type Empresa,
  type FiltroLoja,
} from "@/lib/mocks/financeiro-base";
import {
  linhasDaFolha,
  totalDaFolha,
  type Funcionario,
  type PercentualComissao,
} from "@/lib/mocks/financeiro-folha";
import { INVESTIMENTO_MES } from "@/lib/mocks/painel";

export * from "@/lib/mocks/financeiro-base";
export * from "@/lib/mocks/financeiro-contas";
export * from "@/lib/mocks/financeiro-folha";
export * from "@/lib/mocks/financeiro-notas";

/* ------------------------------------------------------------------ *
 * Custos do mes por loja
 * ------------------------------------------------------------------ */

const CUSTOS_POR_LOJA: Readonly<Record<string, number>> = { l1: 9_320, l2: 22_100 };
const FIXAS_POR_LOJA: Readonly<Record<string, number>> = { l1: 6_200, l2: 2_700 };

/** Todo o marketing do mes e da operacao online: a fatura do Meta Ads. */
const MARKETING_POR_LOJA: Readonly<Record<string, number>> = {
  l1: 0,
  l2: INVESTIMENTO_MES,
};

/* ------------------------------------------------------------------ *
 * Resumo do mes — fonte unica dos KPIs, do grafico e do DRE
 * ------------------------------------------------------------------ */

export interface ResumoFinanceiro {
  saldoCaixa: number;
  entradas: number;
  custos: number;
  marketing: number;
  folha: number;
  fixas: number;
  saidas: number;
  resultado: number;
}

export function resumoDoMes(
  empresas: readonly Empresa[],
  funcionarios: readonly Funcionario[],
  filtro: FiltroLoja,
  percentual: PercentualComissao,
): ResumoFinanceiro {
  const entradas = somaPorLoja(FATURAMENTO_POR_LOJA, filtro);
  const custos = somaPorLoja(CUSTOS_POR_LOJA, filtro);
  const marketing = somaPorLoja(MARKETING_POR_LOJA, filtro);
  const fixas = somaPorLoja(FIXAS_POR_LOJA, filtro);
  const folha = totalDaFolha(linhasDaFolha(funcionarios, filtro, percentual));
  const saidas = custos + marketing + folha + fixas;

  return {
    saldoCaixa: saldoEmCaixa(empresas, filtro),
    entradas,
    custos,
    marketing,
    folha,
    fixas,
    saidas,
    resultado: entradas - saidas,
  };
}

/* ------------------------------------------------------------------ *
 * KPIs da Visao geral
 * ------------------------------------------------------------------ */

export type TomKpi = "neutro" | "sucesso" | "erro";

export interface KpiFinanceiro {
  label: string;
  valor: string;
  sub: string;
  tom: TomKpi;
}

export function kpisDoFinanceiro(
  resumo: ResumoFinanceiro,
  rotuloLoja: string,
): readonly KpiFinanceiro[] {
  return [
    {
      label: "SALDO EM CAIXA",
      valor: moeda(resumo.saldoCaixa),
      sub: `contas bancárias · ${rotuloLoja}`,
      tom: "neutro",
    },
    {
      label: "ENTRADAS NO MÊS",
      valor: moeda(resumo.entradas),
      sub: `vendas · ${rotuloLoja}`,
      tom: "sucesso",
    },
    {
      label: "SAÍDAS NO MÊS",
      valor: moeda(Math.round(resumo.saidas)),
      sub: "custos, marketing, folha e fixas",
      tom: "erro",
    },
    {
      label: "RESULTADO DO MÊS",
      valor: moeda(Math.round(resumo.resultado)),
      sub: "entradas − saídas",
      tom: resumo.resultado >= 0 ? "sucesso" : "erro",
    },
  ];
}

/* ------------------------------------------------------------------ *
 * Grafico Entradas x Saidas (6 meses)
 * ------------------------------------------------------------------ */

const MESES = ["fev", "mar", "abr", "mai", "jun", "jul"] as const;

/** Historico fev–jun. Julho NAO entra aqui: vem do resumo, e bate com o KPI. */
const HISTORICO_ENTRADAS = [62_000, 68_000, 71_000, 74_000, 79_000] as const;
const HISTORICO_SAIDAS = [51_000, 55_000, 58_000, 60_000, 63_000] as const;

/** Participacao historica de cada loja no consolidado (o Online concentra 71%). */
const PESO_DA_LOJA: Readonly<Record<string, number>> = { l1: 0.29, l2: 0.71 };

/** Loja cadastrada agora quase nao pesa no historico dos meses anteriores. */
const PESO_LOJA_NOVA = 0.02;

export interface PontoDoMes {
  mes: string;
  entradas: number;
  saidas: number;
}

export function serieEntradasSaidas(
  filtro: FiltroLoja,
  resumo: ResumoFinanceiro,
): readonly PontoDoMes[] {
  const peso = filtro === TODAS ? 1 : (PESO_DA_LOJA[filtro] ?? PESO_LOJA_NOVA);

  const historico = HISTORICO_ENTRADAS.map((entradas, i) => ({
    mes: MESES[i] ?? "",
    entradas: Math.round(entradas * peso),
    saidas: Math.round((HISTORICO_SAIDAS[i] ?? 0) * peso),
  }));

  const julho = MESES[MESES.length - 1] ?? "";

  return [
    ...historico,
    { mes: julho, entradas: resumo.entradas, saidas: Math.round(resumo.saidas) },
  ];
}

/* ------------------------------------------------------------------ *
 * DRE simplificado
 * ------------------------------------------------------------------ */

export type TipoLinhaDre = "receita" | "saida" | "total";

export interface LinhaDre {
  label: string;
  valor: string;
  tipo: TipoLinhaDre;
}

export function dreDoMes(resumo: ResumoFinanceiro): readonly LinhaDre[] {
  return [
    { label: "Receita de vendas", valor: moeda(resumo.entradas), tipo: "receita" },
    { label: "(−) Custo dos produtos", valor: `− ${moeda(resumo.custos)}`, tipo: "saida" },
    {
      label: "(−) Marketing e anúncios",
      valor: `− ${moeda(resumo.marketing)}`,
      tipo: "saida",
    },
    {
      label: "(−) Folha e comissões",
      valor: `− ${moeda(Math.round(resumo.folha))}`,
      tipo: "saida",
    },
    { label: "(−) Despesas fixas", valor: `− ${moeda(resumo.fixas)}`, tipo: "saida" },
    { label: "Lucro do mês", valor: moeda(Math.round(resumo.resultado)), tipo: "total" },
  ];
}
