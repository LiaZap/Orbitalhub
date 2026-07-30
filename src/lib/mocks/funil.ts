/**
 * Dados do Funil (CRM) — COERENTES com as outras telas (docs/regras-negocio.md).
 *
 * Invariantes que nao podem quebrar:
 *   - "Grupo Revenda SP · R$ 6.800" e a MESMA oportunidade do orcamento ORC-042
 *     de Cobrancas — mesmo cliente, mesmo valor.
 *   - "Roberto Silva" e "Juliana Rocha" sao os mesmos contatos da agenda do
 *     Painel do Vendedor (ligacao de proposta e follow-up).
 *   - Os responsaveis (MS/JP/AL) sao Maria, Joao e Ana — os mesmos do ranking
 *     de vendas atribuidas.
 *
 * WHITE-LABEL: a etapa e guardada como INDICE (0..3), nunca como nome. Quem da
 * nome as etapas e o preset de nicho do tenant (src/lib/nichos/presets.ts).
 * Trocar o nicho da conta renomeia o funil inteiro sem tocar nestes dados.
 */
import { CONTA_DEMO } from "@/lib/mocks/contas";
import type { Nicho } from "@/lib/nichos/presets";

/** As 4 etapas do preset. O indice 3 e a etapa de fechamento (celebracao). */
export type EtapaIndice = 0 | 1 | 2 | 3;

export const ETAPA_FINAL: EtapaIndice = 3;

/** Origem do lead — cor/pill iguais em todas as telas. */
export const ORIGENS = ["WhatsApp", "Instagram", "Anúncio", "Indicação"] as const;

export type Origem = (typeof ORIGENS)[number];

export type TomOrigem = "sucesso" | "primario" | "informativo" | "atencao";

/** WhatsApp verde · Instagram azul · Anuncio ciano · Indicacao ambar. */
const TOM_POR_ORIGEM: Record<Origem, TomOrigem> = {
  WhatsApp: "sucesso",
  Instagram: "primario",
  "Anúncio": "informativo",
  "Indicação": "atencao",
};

export function tomDaOrigem(origem: Origem): TomOrigem {
  return TOM_POR_ORIGEM[origem];
}

export interface Oportunidade {
  id: string;
  /** Multi-tenant: toda leitura filtra pelo tenant da sessao. */
  contaId: string;
  /** Cliente ou empresa. */
  nome: string;
  /** Indice da etapa no preset do nicho — NUNCA o nome da etapa. */
  etapa: EtapaIndice;
  valor: number;
  origem: Origem;
  /** Iniciais do responsavel (MS = Maria, JP = Joao, AL = Ana). */
  responsavel: string;
  /** Ha quantos dias o card esta parado nesta etapa. 0 = entrou hoje. */
  diasNaEtapa: number;
  /**
   * Detalhe livre (oportunidades criadas na tela). Quando ausente, o detalhe
   * vem do catalogo do nicho via `indiceDetalhe`.
   */
  detalhe?: string;
  /** Posicao no catalogo de detalhes do nicho. */
  indiceDetalhe: number;
}

type OportunidadeBase = Omit<Oportunidade, "contaId">;

const BASE: readonly OportunidadeBase[] = [
  { id: "o1", nome: "Carla Mendes", etapa: 0, valor: 480, origem: "Instagram", responsavel: "MS", diasNaEtapa: 1, indiceDetalhe: 0 },
  { id: "o2", nome: "Grupo Revenda SP", etapa: 1, valor: 6800, origem: "WhatsApp", responsavel: "MS", diasNaEtapa: 3, indiceDetalhe: 1 },
  { id: "o3", nome: "Roberto Silva", etapa: 1, valor: 268, origem: "WhatsApp", responsavel: "MS", diasNaEtapa: 2, indiceDetalhe: 2 },
  { id: "o4", nome: "Juliana Rocha", etapa: 2, valor: 390, origem: "Anúncio", responsavel: "MS", diasNaEtapa: 1, indiceDetalhe: 3 },
  { id: "o5", nome: "Condomínio Jardins", etapa: 2, valor: 2300, origem: "Indicação", responsavel: "JP", diasNaEtapa: 5, indiceDetalhe: 4 },
  { id: "o6", nome: "Fernanda Costa", etapa: 3, valor: 189, origem: "Anúncio", responsavel: "AL", diasNaEtapa: 0, indiceDetalhe: 5 },
  { id: "o7", nome: "Pedro Alves", etapa: 3, valor: 149, origem: "WhatsApp", responsavel: "JP", diasNaEtapa: 0, indiceDetalhe: 6 },
];

export const OPORTUNIDADES: readonly Oportunidade[] = BASE.map((o) => ({
  ...o,
  contaId: CONTA_DEMO.id,
}));

/**
 * Catalogo de detalhes por segmento. O que o cliente quer comprar muda com o
 * nicho — um card de escola fala de matricula, um de oficina fala de peca.
 * E DADO (exemplo do card), nao configuracao: os NOMES de etapa/modulo
 * continuam vindo exclusivamente do preset.
 */
export const DETALHES_POR_NICHO: Record<Nicho, readonly string[]> = {
  varejo: [
    "Vestido midi terracota · M",
    "Tabela atacado · 40 peças",
    "2 peças · saia + tricô",
    "Kit presente · embalagem especial",
    "Uniformes p/ equipe · 12 un",
    "Pedido #4310 · recompra",
    "Troca convertida em upgrade",
  ],
  escola: [
    "Ensino Fundamental I · 1 filho",
    "2 filhos · Infantil + Fund. II",
    "Transferência · 9º ano",
    "Bolsa 20% solicitada",
    "Curso de férias · julho",
    "Rematrícula 2027",
    "Integral · com material",
  ],
  autopecas: [
    "Gol G7 · filtros + pastilhas",
    "Frota 6 veículos · revisão",
    "Hilux 2022 · kit embreagem",
    "Onix · para-choque + pintura",
    "Peças OEM · retífica parcial",
    "S10 · suspensão completa",
    "Civic · correia dentada",
  ],
  clinica: [
    "1ª consulta · dermato",
    "Avaliação ortodôntica",
    "Clareamento · 6 sessões",
    "Check-up completo",
    "Fisioterapia · 10 sessões",
    "Retorno semestral",
    "Convênio em análise",
  ],
  imobiliaria: [
    "Apto 2 dorm · Pinheiros",
    "Casa · até R$ 850 mil",
    "Sala comercial · locação",
    "Apto 3 dorm · permuta",
    "Terreno · Granja Viana",
    "Locação · mudança em 30d",
    "Investidor · 2 unidades",
  ],
  academia: [
    "Musculação · manhã",
    "Casal · plano família",
    "Personal 2x semana",
    "Cross · plano anual",
    "Retorno pós-lesão",
    "Estudante · meio período",
    "Corporativo · 8 vagas",
  ],
  restaurante: [
    "Aniversário · 40 pessoas",
    "Casamento · 120 convidados",
    "Coffee corporativo mensal",
    "Formatura · buffet completo",
    "Delivery corporativo · 30/dia",
    "Confraternização de fim de ano",
    "Food truck em evento",
  ],
  servicos: [
    "Site institucional",
    "Gestão de redes · 6 meses",
    "Consultoria financeira",
    "Projeto arquitetônico",
    "Contabilidade mensal",
    "Assessoria jurídica",
    "Manutenção predial",
  ],
};

/** Detalhe do card: o que o cliente pediu, na lingua do segmento do tenant. */
export function detalheDaOportunidade(op: Oportunidade, nicho: Nicho): string {
  const catalogo = DETALHES_POR_NICHO[nicho];
  return op.detalhe ?? catalogo[op.indiceDetalhe] ?? catalogo[0] ?? "—";
}

/**
 * "R$ 6.800". Formatacao MANUAL (sem Intl) de proposito: o mesmo texto tem de
 * sair no servidor e no browser, senao a hidratacao acusa divergencia.
 */
export function formatarReais(valor: number): string {
  const inteiro = Math.round(valor);
  const digitos = String(Math.abs(inteiro)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${inteiro < 0 ? "−" : ""}${digitos}`;
}

/** "hoje" · "há 1 dia" · "há 5 dias". */
export function rotuloDias(dias: number): string {
  if (dias <= 0) return "hoje";
  if (dias === 1) return "há 1 dia";
  return `há ${dias} dias`;
}

/** Le "6.800", "6800", "1.234,50" e devolve numero. Lixo vira 0. */
export function lerValor(texto: string): number {
  const limpo = texto.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  const n = Number.parseFloat(limpo);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export interface KpiFunil {
  label: string;
  valor: string;
}

/**
 * Indicadores HISTORICOS (ultimos 30 dias) — nao saem do board atual, porque o
 * board so mostra o que esta aberto hoje. Valores do prototipo hi-fi
 * (design_handoff/Orbital Hub.dc.html, `crmKpis`), que e a fonte da verdade.
 */
const TAXA_GANHO_30D = "32%";
const TEMPO_MEDIO_ATE_FECHAR = "4,2 dias";

/**
 * Os 4 KPIs do topo. Os dois primeiros sao DERIVADOS do board (nunca numero
 * solto): abertas = tudo que ainda nao chegou na etapa final. Os dois ultimos
 * sao historicos e vem das constantes acima.
 */
export function kpisDoFunil(itens: readonly Oportunidade[]): readonly KpiFunil[] {
  const abertas = itens.filter((o) => o.etapa < ETAPA_FINAL);
  const valorNoFunil = abertas.reduce((total, o) => total + o.valor, 0);

  return [
    { label: "OPORTUNIDADES ABERTAS", valor: String(abertas.length) },
    { label: "VALOR NO FUNIL", valor: formatarReais(valorNoFunil) },
    { label: "TAXA DE GANHO (30D)", valor: TAXA_GANHO_30D },
    { label: "TEMPO MÉDIO ATÉ FECHAR", valor: TEMPO_MEDIO_ATE_FECHAR },
  ];
}

// A leitura real do funil vive em src/lib/db/queries/funil.ts (lê do Postgres).
// OPORTUNIDADES acima é a fonte tipada que o seed (scripts/seed-funil.mjs) espelha.
