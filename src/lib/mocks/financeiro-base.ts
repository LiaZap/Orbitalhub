/**
 * Financeiro · base — empresas, lojas e o filtro multi-CNPJ.
 *
 * Este e o nucleo do qual TUDO no Financeiro depende (contas, folha, notas e os
 * agregados). Vive separado de `financeiro.ts` por dois motivos: o limite de 500
 * linhas por arquivo e para nao criar import circular entre os modulos da tela.
 * A tela importa sempre de `@/lib/mocks/financeiro` (fachada).
 *
 * COERENCIA (docs/regras-negocio.md, secao 4):
 *   Faturamento 86.320 = 24.900 (Pinheiros) + 61.420 (Online) = FATURAMENTO_MES
 *   do Painel = Entradas do mes. A soma das lojas E o faturamento.
 */
import { dataValida, moeda, valorEmReais } from "@/lib/mocks/cobrancas";
import { FATURAMENTO_MES } from "@/lib/mocks/painel";

export { dataValida, moeda, valorEmReais };

/* ------------------------------------------------------------------ *
 * Filtro de loja (multi-CNPJ) — filtra TUDO na tela
 * ------------------------------------------------------------------ */

/** Valor do seletor quando nenhuma loja esta filtrada. */
export const TODAS = "todas";

/** Id de empresa ou TODAS. */
export type FiltroLoja = string;

export function naLoja(idLoja: string, filtro: FiltroLoja): boolean {
  return filtro === TODAS || idLoja === filtro;
}

/* ------------------------------------------------------------------ *
 * Empresas e contas bancarias
 * ------------------------------------------------------------------ */

export type Regime = "Simples Nacional" | "Lucro Presumido" | "Lucro Real" | "MEI";

export const REGIMES: readonly Regime[] = [
  "Simples Nacional",
  "Lucro Presumido",
  "Lucro Real",
  "MEI",
];

export interface ContaBancaria {
  banco: string;
  detalhe: string;
  /** Saldo MANUAL: sem Open Finance no MVP — editado inline, estilo planilha. */
  saldo: number;
}

export interface Empresa {
  id: string;
  /**
   * Chave estável da loja para os mapas de agregado do relatório
   * (faturamento/custos/contas/folha): "l1"/"l2" nas lojas conhecidas; nas
   * cadastradas agora, cai no próprio id (sem dado de relatório → agregados 0).
   */
  chave: string;
  nome: string;
  /** Como a loja aparece nos filtros e pills (curto). */
  apelido: string;
  tipo: string;
  razao: string;
  cnpj: string;
  ie: string;
  regime: Regime;
  /** Token de cor do avatar — nunca hex. */
  cor: string;
  bancos: readonly ContaBancaria[];
}

export const EMPRESAS: readonly Empresa[] = [
  {
    id: "l1",
    chave: "l1",
    nome: "Merlos Pinheiros",
    apelido: "Pinheiros",
    tipo: "Loja física · São Paulo",
    razao: "Merlos Comércio de Moda Ltda",
    cnpj: "12.345.678/0001-90",
    ie: "123.456.789.110",
    regime: "Simples Nacional",
    cor: "var(--primario)",
    bancos: [{ banco: "Itaú PJ", detalhe: "ag 0912 · cc 34567-8", saldo: 14_870 }],
  },
  {
    id: "l2",
    chave: "l2",
    nome: "Merlos Online",
    apelido: "Online",
    tipo: "E-commerce · marketplaces",
    razao: "Merlos Digital Ltda",
    cnpj: "23.456.789/0001-01",
    ie: "Isento",
    regime: "Simples Nacional",
    cor: "var(--ciano)",
    bancos: [
      { banco: "Nubank PJ", detalhe: "ag 0001 · cc 778899-0", saldo: 19_310 },
      { banco: "Mercado Pago", detalhe: "carteira digital", saldo: 8_000 },
    ],
  },
];

/** Detalhe padrao de conta bancaria cadastrada na mao. */
export const DETALHE_SALDO_MANUAL = "saldo informado manualmente";

export function empresasVisiveis(
  empresas: readonly Empresa[],
  filtro: FiltroLoja,
): readonly Empresa[] {
  return empresas.filter((e) => naLoja(e.chave, filtro));
}

/** "todas as lojas" / "Pinheiros" — subtitulo dos KPIs. */
export function rotuloDaLoja(empresas: readonly Empresa[], filtro: FiltroLoja): string {
  if (filtro === TODAS) return "todas as lojas";
  return empresas.find((e) => e.chave === filtro)?.apelido ?? "—";
}

/** Loja de uma linha (pill da lista de contas) — casa pela CHAVE (l1/l2). */
export function apelidoDaLoja(empresas: readonly Empresa[], chave: string): string {
  return empresas.find((e) => e.chave === chave)?.apelido ?? "—";
}

/** Saldo em caixa = soma dos saldos bancarios das empresas visiveis. */
export function saldoEmCaixa(empresas: readonly Empresa[], filtro: FiltroLoja): number {
  return empresasVisiveis(empresas, filtro).reduce(
    (total, e) => total + e.bancos.reduce((s, b) => s + b.saldo, 0),
    0,
  );
}

/* ------------------------------------------------------------------ *
 * Faturamento por loja — a soma E o faturamento do Painel
 * ------------------------------------------------------------------ */

/** Faturamento da loja fisica (o unico numero proprio do Financeiro). */
const FATURAMENTO_PINHEIROS = 24_900;

/**
 * O e-commerce e o RESTO do faturamento (61.420). Assim a soma das lojas E,
 * POR CONSTRUCAO, o FATURAMENTO_MES do Painel (86.320) — nao por coincidencia.
 * Mudou o faturamento no Painel, o Financeiro acompanha sozinho.
 */
export const FATURAMENTO_POR_LOJA: Readonly<Record<string, number>> = {
  l1: FATURAMENTO_PINHEIROS,
  l2: FATURAMENTO_MES - FATURAMENTO_PINHEIROS,
};

/** Faturamento do mes de UMA empresa (card da aba Empresas & Lojas). */
export function faturamentoDaEmpresa(id: string): number {
  return FATURAMENTO_POR_LOJA[id] ?? 0;
}

/** Soma um mapa "valor por loja" respeitando o filtro do seletor. */
export function somaPorLoja(
  mapa: Readonly<Record<string, number>>,
  filtro: FiltroLoja,
): number {
  if (filtro === TODAS) return Object.values(mapa).reduce((a, b) => a + b, 0);
  return mapa[filtro] ?? 0;
}

/* ------------------------------------------------------------------ *
 * Cadastro de empresa / loja
 * ------------------------------------------------------------------ */

export interface NovaEmpresa {
  nome: string;
  razao: string;
  cnpj: string;
  regime: Regime;
  banco: string;
  saldo: number;
}

/** Avatares giram entre os tokens da marca — nunca hex solto. */
const CORES_EMPRESA = ["var(--primario)", "var(--ciano)", "var(--sucesso)"] as const;

export function criarEmpresa(dados: NovaEmpresa, existentes: readonly Empresa[]): Empresa {
  const nome = dados.nome.trim();
  const partes = nome.split(/\s+/).filter(Boolean);

  const novoId = `emp-${Date.now()}`;
  return {
    id: novoId,
    // Loja nova não tem dado nos mapas de relatório → chave = próprio id (agregados 0).
    chave: novoId,
    nome,
    apelido: partes[partes.length - 1] ?? nome,
    tipo: "Cadastrada agora · saldo manual",
    razao: dados.razao.trim() || "—",
    cnpj: dados.cnpj.trim() || "—",
    ie: "—",
    regime: dados.regime,
    cor: CORES_EMPRESA[existentes.length % CORES_EMPRESA.length] ?? CORES_EMPRESA[0],
    bancos: dados.banco.trim()
      ? [{ banco: dados.banco.trim(), detalhe: DETALHE_SALDO_MANUAL, saldo: dados.saldo }]
      : [],
  };
}

/** Iniciais do avatar: "Merlos Pinheiros" -> "MP". */
export function iniciaisDe(nome: string): string {
  const letras = nome
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0] ?? "");
  return letras.join("").toUpperCase() || "—";
}
