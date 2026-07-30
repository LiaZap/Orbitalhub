/**
 * Vendas & E-commerce — dados de exemplo tipados + SERVICE MOCKADO dos
 * marketplaces e do Bling (docs/regras-negocio.md, secao 10).
 *
 * Os numeros sao os do prototipo hi-fi. Coerencia (secao 4) — nada inventado:
 *   - FATURAMENTO DO MES = R$ 86.320: IMPORTADO de painel.ts (soma das lojas).
 *     Nao ha um segundo "86.320" digitado nesta base.
 *   - Fernanda Costa ja aparece em Conversas com o "Pedido #4310 · Nuvem Shop ·
 *     R$ 189,90" no historico; aqui o pedido #4320 (Nuvem Shop, R$ 189,90) e o
 *     mesmo ticket do produto "Vestido Midi Terracota".
 *   - "Blusa Trico Off-white" tem divergencia de estoque na Shopee: o mesmo
 *     produto aparece no 3o alerta da operacao. Um dado, uma fonte.
 *
 * INTEGRACAO REAL (pos-MVP): Nuvem Shop, Mercado Livre, Shopee, TikTok Shop e
 * Bling. `marketplacesMock` e `blingMock` tem a MESMA assinatura que os services
 * reais terao — trocar a implementacao nao encosta na UI (CLAUDE.md).
 */
import type { BadgeProps } from "@/components/ui/badge";
import { moeda } from "@/lib/mocks/cobrancas";
import { FATURAMENTO_MES } from "@/lib/mocks/painel";

type TomBadge = NonNullable<BadgeProps["tom"]>;

/* ------------------------------------------------------------------ *
 * Canais
 * ------------------------------------------------------------------ */

export const CANAIS = ["Nuvem Shop", "Mercado Livre", "Shopee", "TikTok Shop"] as const;

export type Canal = (typeof CANAIS)[number];

/**
 * Cor de cada canal (design_handoff, tela 7): Nuvem Shop azul-royal ·
 * Mercado Livre ambar · Shopee vermelho · TikTok ciano.
 * Valores em TOKEN — o grafico e os dots consomem daqui, nunca hex.
 */
export const COR_CANAL: Record<Canal, string> = {
  "Nuvem Shop": "var(--primario)",
  "Mercado Livre": "var(--atencao)",
  Shopee: "var(--erro)",
  "TikTok Shop": "var(--ciano)",
};

/** O mesmo mapa, na linguagem do <Badge> (pill translucido). */
export const TOM_CANAL: Record<Canal, TomBadge> = {
  "Nuvem Shop": "primario",
  "Mercado Livre": "atencao",
  Shopee: "erro",
  "TikTok Shop": "informativo",
};

/* ------------------------------------------------------------------ *
 * Faturamento por canal — 8 semanas, barras empilhadas
 * ------------------------------------------------------------------ */

/**
 * Serie de cada canal nas ultimas 8 semanas, em R$ mil.
 *
 * O prototipo desenha estas barras SEM eixo Y e sem tooltip: o que a tela conta
 * e a PROPORCAO entre os canais e a tendencia de alta, nao o valor exato de cada
 * semana. Mantemos igual (sem eixo, sem tooltip) para nao afirmar na tela um
 * numero que nao existe na fonte da verdade.
 */
const SERIES: Record<Canal, readonly number[]> = {
  "Nuvem Shop": [8, 9, 10, 9, 11, 12, 11, 13],
  "Mercado Livre": [5, 6, 5, 7, 6, 7, 8, 8],
  Shopee: [3, 3, 4, 3, 4, 4, 5, 5],
  "TikTok Shop": [2, 2, 3, 3, 3, 4, 4, 5],
};

const SEMANAS = 8;

export type PontoSemana = { semana: string } & Record<Canal, number>;

export const FATURAMENTO_POR_CANAL: readonly PontoSemana[] = Array.from(
  { length: SEMANAS },
  (_, i) => ({
    semana: `sem ${i + 1}`,
    "Nuvem Shop": SERIES["Nuvem Shop"][i] ?? 0,
    "Mercado Livre": SERIES["Mercado Livre"][i] ?? 0,
    Shopee: SERIES.Shopee[i] ?? 0,
    "TikTok Shop": SERIES["TikTok Shop"][i] ?? 0,
  }),
);

/**
 * Participacao de cada canal no faturamento (treemap "Transaction report" do
 * Figma). Tudo DERIVADO de SERIES: total das 8 semanas, share sobre o todo e a
 * tendencia (ultima semana vs a primeira). Nenhum numero digitado a mais.
 */
export interface ParticipacaoCanal {
  canal: Canal;
  total: number;
  share: number; // 0..1
  delta: string; // "+18%"
}

export function participacaoPorCanal(): readonly ParticipacaoCanal[] {
  const totais = CANAIS.map((canal) => ({
    canal,
    total: SERIES[canal].reduce((s, v) => s + v, 0),
  }));
  const somaGeral = totais.reduce((s, c) => s + c.total, 0) || 1;

  return totais
    .map(({ canal, total }) => {
      const serie = SERIES[canal];
      const primeiro = serie[0] || 1;
      const ultimo = serie[serie.length - 1] ?? primeiro;
      const variacao = Math.round(((ultimo - primeiro) / primeiro) * 100);
      return {
        canal,
        total,
        share: total / somaGeral,
        delta: `${variacao >= 0 ? "+" : ""}${variacao}%`,
      };
    })
    .sort((a, b) => b.total - a.total);
}

/* ------------------------------------------------------------------ *
 * Alertas da operacao
 * ------------------------------------------------------------------ */

export interface AlertaOperacao {
  texto: string;
  /** Cor do dot: ambar (estoque), vermelho (fiscal), ciano (sync). */
  tom: "atencao" | "erro" | "informativo";
  /**
   * Quando o alerta NASCE de um produto, o SKU dele. Um dado, uma fonte: se o
   * produto voltar a bater com o Bling, o alerta some junto — nunca sobra na
   * Visao geral um aviso que a aba Produtos ja desmentiu.
   */
  sku?: string;
}

export const ALERTAS: readonly AlertaOperacao[] = [
  {
    texto: "5 produtos com estoque baixo · reponha antes do fim de semana",
    tom: "atencao",
  },
  { texto: "2 pedidos aguardando emissão de NF-e no Bling", tom: "erro" },
  {
    texto: "Divergência de estoque na Shopee · Blusa Tricô Off-white",
    tom: "informativo",
    sku: "BT-201",
  },
];

/* ------------------------------------------------------------------ *
 * Pedidos
 * ------------------------------------------------------------------ */

export type StatusPedido = "Pago" | "Enviado" | "Entregue" | "Cancelado";

/** Pago verde · Enviado ciano · Entregue neutro · Cancelado vermelho. */
export const TOM_STATUS_PEDIDO: Record<StatusPedido, TomBadge> = {
  Pago: "sucesso",
  Enviado: "informativo",
  Entregue: "neutro",
  Cancelado: "erro",
};

/**
 * `type` e nao `interface` de proposito: so um alias de objeto ganha index
 * signature implicita, que e o que o <Tabela> generico exige
 * (`T extends Record<string, unknown>`).
 */
export type Pedido = {
  numero: string;
  canal: Canal;
  cliente: string;
  /** Em reais. A tela formata com `preco()` — o mock nunca guarda texto de moeda. */
  valor: number;
  status: StatusPedido;
  /** Como o prototipo mostra: "hoje", "ontem" ou dd/mm. */
  data: string;
};

const PEDIDOS: readonly Pedido[] = [
  {
    numero: "#4321",
    canal: "Mercado Livre",
    cliente: "Camila Ribeiro",
    valor: 219.8,
    status: "Pago",
    data: "hoje",
  },
  {
    numero: "#4320",
    canal: "Nuvem Shop",
    cliente: "Tatiane Souza",
    valor: 189.9,
    status: "Pago",
    data: "hoje",
  },
  {
    numero: "#4319",
    canal: "TikTok Shop",
    cliente: "Bruna Ferraz",
    valor: 96.5,
    status: "Enviado",
    data: "ontem",
  },
  {
    numero: "#4318",
    canal: "Shopee",
    cliente: "Renata Dias",
    valor: 74.9,
    status: "Enviado",
    data: "ontem",
  },
  {
    numero: "#4317",
    canal: "Nuvem Shop",
    cliente: "Marcos Paulo",
    valor: 312.4,
    status: "Entregue",
    data: "10/07",
  },
  {
    numero: "#4316",
    canal: "Mercado Livre",
    cliente: "Aline Castro",
    valor: 129,
    status: "Cancelado",
    data: "09/07",
  },
];

/** "Todos" + um filtro por canal (prototipo: orderFilters). */
export const FILTRO_TODOS = "Todos" as const;

export type FiltroCanal = typeof FILTRO_TODOS | Canal;

export const FILTROS_CANAL: readonly FiltroCanal[] = [FILTRO_TODOS, ...CANAIS];

/** Recorte por canal. `Todos` devolve a fila inteira. */
export function filtrarPedidos(
  pedidos: readonly Pedido[],
  filtro: FiltroCanal,
): readonly Pedido[] {
  return filtro === FILTRO_TODOS ? pedidos : pedidos.filter((p) => p.canal === filtro);
}

/* ------------------------------------------------------------------ *
 * Produtos
 * ------------------------------------------------------------------ */

export type StatusSync = "Sincronizado com Bling" | "Divergência de estoque";

export const SYNC_OK: StatusSync = "Sincronizado com Bling";
export const SYNC_DIVERGENTE: StatusSync = "Divergência de estoque";

/** Verde quando o Bling e os marketplaces batem; ambar na divergencia. */
export function tomDoSync(sync: StatusSync): TomBadge {
  return sync === SYNC_OK ? "sucesso" : "atencao";
}

/** Cor que tinge a thumb do produto. Nao e dado do produto: e so aparencia. */
type TintaThumb = "atencao" | "bubble-out" | "primario" | "sucesso";

export interface Produto {
  sku: string;
  nome: string;
  /** Em quantos marketplaces a peca esta anunciada. */
  canais: number;
  estoque: number;
  /** Abaixo do minimo — o numero fica ambar (prototipo: `low`). */
  estoqueBaixo: boolean;
  /** Em reais. */
  preco: number;
  sync: StatusSync;
  tinta: TintaThumb;
}

const PRODUTOS: readonly Produto[] = [
  {
    sku: "VM-114",
    nome: "Vestido Midi Terracota",
    canais: 4,
    estoque: 12,
    estoqueBaixo: false,
    preco: 189.9,
    sync: SYNC_OK,
    tinta: "atencao",
  },
  {
    sku: "BT-201",
    nome: "Blusa Tricô Off-white",
    canais: 3,
    estoque: 4,
    estoqueBaixo: true,
    preco: 149,
    sync: SYNC_DIVERGENTE,
    tinta: "bubble-out",
  },
  {
    sku: "SP-088",
    nome: "Saia Plissada Grafite",
    canais: 4,
    estoque: 21,
    estoqueBaixo: false,
    preco: 119.9,
    sync: SYNC_OK,
    tinta: "primario",
  },
  {
    sku: "KP-010",
    nome: "Kit Presente Inverno",
    canais: 2,
    estoque: 9,
    estoqueBaixo: false,
    preco: 249.9,
    sync: SYNC_OK,
    tinta: "sucesso",
  },
];

/**
 * Alertas que ainda valem para ESTA lista de produtos: o alerta preso a um SKU
 * (divergencia de estoque) desaparece quando o produto volta a bater com o Bling.
 * A Visao geral e a aba Produtos leem a MESMA verdade.
 */
export function alertasAtivos(
  alertas: readonly AlertaOperacao[],
  produtos: readonly Produto[],
): readonly AlertaOperacao[] {
  return alertas.filter(
    (alerta) =>
      !alerta.sku ||
      produtos.some((p) => p.sku === alerta.sku && p.sync !== SYNC_OK),
  );
}

/**
 * Gradiente da thumb — escuro nos DOIS temas, como em Criativos
 * (--thumb-base/--thumb-fundo). Se usasse --bg-elevated, clarearia no tema claro.
 */
export function gradienteDaThumb(tinta: TintaThumb): string {
  const cor = tinta === "bubble-out" ? "var(--bubble-out)" : `var(--${tinta})`;
  return `linear-gradient(135deg, color-mix(in srgb, ${cor} 18%, var(--thumb-base)), var(--thumb-fundo))`;
}

/* ------------------------------------------------------------------ *
 * KPIs — numeros do prototipo. Faturamento vem do Painel, nao daqui.
 * ------------------------------------------------------------------ */

export interface KpiVendas {
  label: string;
  valor: string;
  /** Texto livre, como no prototipo. A cor e sempre verde (todos sao bons). */
  delta: string;
}

export const KPIS: readonly KpiVendas[] = [
  { label: "PEDIDOS HOJE", valor: "18", delta: "+4 vs. ontem" },
  { label: "FATURAMENTO DO MÊS", valor: moeda(FATURAMENTO_MES), delta: "+9% ▲" },
  { label: "TICKET MÉDIO", valor: "R$ 132", delta: "+5% ▲" },
  // Cair e BOM: menos pedido parado na esteira. Por isso verde com sinal negativo.
  { label: "PENDENTES DE ENVIO", valor: "7", delta: "−2 ▲" },
];

/* ------------------------------------------------------------------ *
 * Formatacao
 * ------------------------------------------------------------------ */

/** Preco de pedido/produto — centavos SEMPRE visiveis: "R$ 219,80", "R$ 129,00". */
export function preco(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/* ------------------------------------------------------------------ *
 * Services mockados (mesma assinatura da integracao real)
 * ------------------------------------------------------------------ */

/** Respiro para a UI exercitar o estado "carregando". */
function espera(ms: number): Promise<void> {
  return new Promise((resolver) => {
    setTimeout(resolver, ms);
  });
}

/**
 * Agregador dos marketplaces (Nuvem Shop, Mercado Livre, Shopee, TikTok Shop).
 * Na integracao real cada metodo vira uma chamada autenticada por conta —
 * por isso recebe o tenant.
 */
export interface ServicoMarketplaces {
  listarPedidos(contaId: string, filtro?: FiltroCanal): Promise<readonly Pedido[]>;
  listarProdutos(contaId: string): Promise<readonly Produto[]>;
  faturamentoPorCanal(contaId: string): Promise<readonly PontoSemana[]>;
  listarAlertas(contaId: string): Promise<readonly AlertaOperacao[]>;
}

export const marketplacesMock: ServicoMarketplaces = {
  async listarPedidos(_contaId, filtro = FILTRO_TODOS) {
    return filtrarPedidos(PEDIDOS, filtro);
  },
  async listarProdutos() {
    return PRODUTOS;
  },
  async faturamentoPorCanal() {
    return FATURAMENTO_POR_CANAL;
  },
  async listarAlertas() {
    return ALERTAS;
  },
};

/** ERP Bling — estoque e nota fiscal. */
export interface ServicoBling {
  /** Reconcilia o estoque do SKU entre o Bling e os marketplaces. */
  sincronizarProduto(sku: string): Promise<StatusSync>;
}

export const blingMock: ServicoBling = {
  async sincronizarProduto() {
    await espera(700);
    return SYNC_OK;
  },
};
