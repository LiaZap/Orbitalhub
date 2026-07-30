/**
 * Cobrancas / Orcamentos — dados de exemplo tipados (docs/regras-negocio.md).
 *
 * O NOME da tela, do documento e do item da sidebar NAO moram aqui: vem do
 * preset de nicho do tenant (src/lib/nichos/presets.ts). Aqui ficam so os DADOS
 * — e ate a descricao de cada documento muda por nicho: uma cobranca de escola
 * nao e "Pedido atacado · 40 pecas". Mesmo padrao de DETALHES_POR_NICHO do Funil.
 *
 * Coerencia (docs/regras-negocio.md secao 4) — nunca inventar numero solto.
 * Todos os numeros abaixo sao os do prototipo hi-fi:
 *   - KPIs do mes: 14 enviados · 64% de aceite · 3 aguardando · R$ 21.480 recebidos
 *   - As 5 linhas (ORC-038..042) com cliente, valor, tipo, forma e status
 *   - "Grupo Revenda SP · R$ 6.800" e a MESMA oportunidade do Funil (ORC-042);
 *     Fernanda Costa (189) e Pedro Alves (149) sao as oportunidades ganhas.
 */
import type { Nicho } from "@/lib/nichos/presets";

export type StatusCobranca = "Enviado" | "Aceito" | "Pago" | "Aguardando" | "Recusado";
export type TipoCobranca = "Único" | "Recorrente";
export type FormaPagamento = "PIX" | "Boleto" | "Cartão";

export const TIPOS: readonly TipoCobranca[] = ["Único", "Recorrente"];
export const FORMAS: readonly FormaPagamento[] = ["PIX", "Boleto", "Cartão"];

/** Tom do Badge por status (design-system.md): ciano / verde / ambar / vermelho. */
export const TOM_STATUS: Record<
  StatusCobranca,
  "informativo" | "sucesso" | "atencao" | "erro"
> = {
  Enviado: "informativo",
  Aceito: "sucesso",
  Pago: "sucesso",
  Aguardando: "atencao",
  Recusado: "erro",
};

export interface Cobranca {
  numero: string;
  cliente: string;
  /** Muda com o nicho da conta — ver DESCRICOES_POR_NICHO. */
  descricao: string;
  tipo: TipoCobranca;
  forma: FormaPagamento;
  /** Em reais. */
  valor: number;
  /**
   * dd/mm/aaaa. Captado no formulario para o lembrete de vencimento por
   * WhatsApp (vira job de fila na integracao real) — a lista nao exibe.
   */
  vencimento: string;
  status: StatusCobranca;
}

/** Linha sem a descricao, que so existe depois de saber o nicho da conta. */
type LinhaBase = Omit<Cobranca, "descricao">;

const LINHAS: readonly LinhaBase[] = [
  {
    numero: "ORC-042",
    cliente: "Grupo Revenda SP",
    tipo: "Único",
    forma: "PIX",
    valor: 6800,
    vencimento: "20/07/2026",
    status: "Enviado",
  },
  {
    numero: "ORC-041",
    cliente: "Condomínio Jardins",
    tipo: "Recorrente",
    forma: "Boleto",
    valor: 2300,
    vencimento: "25/07/2026",
    status: "Aceito",
  },
  {
    numero: "ORC-040",
    cliente: "Fernanda Costa",
    tipo: "Único",
    forma: "PIX",
    valor: 189,
    vencimento: "08/07/2026",
    status: "Pago",
  },
  {
    numero: "ORC-039",
    cliente: "Juliana Rocha",
    tipo: "Único",
    forma: "Cartão",
    valor: 390,
    vencimento: "10/07/2026",
    status: "Aguardando",
  },
  {
    numero: "ORC-038",
    cliente: "Pedro Alves",
    tipo: "Único",
    forma: "PIX",
    valor: 149,
    vencimento: "05/07/2026",
    status: "Recusado",
  },
];

/**
 * Descricoes por segmento (white-label profundo). Uma por linha de LINHAS,
 * na mesma ordem. Fonte: objeto NICHOS (cobDescs) do prototipo hi-fi.
 */
const DESCRICOES_POR_NICHO: Record<Nicho, readonly string[]> = {
  varejo: [
    "Pedido atacado · 40 peças",
    "Uniformes corporativos · 12 un",
    "Kit presente corporativo",
    "Pedido #4321 · link de pagamento",
    "Reserva Coleção Inverno",
  ],
  escola: [
    "Mensalidade agosto · Fund. I",
    "Matrícula 2027 + material",
    "Mensalidade agosto · Infantil",
    "Curso de férias · julho",
    "Rematrícula com desconto",
  ],
  autopecas: [
    "Kit embreagem Hilux + mão de obra",
    "Revisão frota · 6 veículos",
    "Pastilhas + discos Gol G7",
    "Suspensão S10 · peças e serviço",
    "Correia dentada Civic",
  ],
  clinica: [
    "Plano ortodôntico · mensal",
    "Clareamento · 6 sessões",
    "Consulta + exames",
    "Fisioterapia · pacote 10 sessões",
    "Mensalidade de acompanhamento",
  ],
  imobiliaria: [
    "Proposta apto 604 · Pinheiros",
    "Locação sala 12 · 30 meses",
    "Reserva unidade 1203",
    "Proposta casa cond. fechado",
    "Taxa de intermediação",
  ],
  academia: [
    "Plano anual · à vista",
    "Plano família · mensal",
    "Personal trainer · 8 aulas",
    "Plano corporativo · 8 vagas",
    "Mensalidade musculação",
  ],
  restaurante: [
    "Buffet casamento · 120 pax",
    "Coffee break mensal · contrato",
    "Aniversário · 40 pessoas",
    "Marmitas corporativas · 30/dia",
    "Sinal formatura · buffet",
  ],
  servicos: [
    "Site institucional · 50% entrada",
    "Fee mensal · redes sociais",
    "Consultoria · pacote 3 meses",
    "Projeto executivo",
    "Retainer jurídico mensal",
  ],
};

/** Lista do tenant: as mesmas linhas, com a descricao do nicho da conta. */
export function cobrancasDoNicho(nicho: Nicho): readonly Cobranca[] {
  const descricoes = DESCRICOES_POR_NICHO[nicho];
  return LINHAS.map((linha, i) => ({ ...linha, descricao: descricoes[i] ?? "—" }));
}

/* ------------------------------------------------------------------ *
 * KPIs — numeros do MES, exatamente os do prototipo hi-fi.
 * Nao sao derivados da lista: a lista mostra os 5 documentos mais recentes,
 * o mes inteiro teve 14. O que a tela faz e somar o que o usuario cria na
 * sessao (documento novo nasce "Enviado" = enviado no mes + aguardando resposta).
 * ------------------------------------------------------------------ */

export const ENVIADOS_NO_MES = 14;
export const TAXA_DE_ACEITE = "64%";
export const AGUARDANDO_RESPOSTA = 3;
export const RECEBIDO_NO_MES = 21_480;

export interface KpiCobranca {
  label: string;
  valor: string;
}

/**
 * KPIs do mês (constantes históricas) + os criados NESTA sessão. `baseInicial` é a
 * contagem carregada do banco no load (não a constante do mock) — senão, com a
 * lista vinda do Postgres, o delta driftaria a cada recarga após criar.
 */
export function kpisDeCobrancas(
  itens: readonly Cobranca[],
  baseInicial: number,
): readonly KpiCobranca[] {
  const criadosAgora = Math.max(itens.length - baseInicial, 0);

  return [
    { label: "ENVIADOS NO MÊS", valor: String(ENVIADOS_NO_MES + criadosAgora) },
    { label: "TAXA DE ACEITE", valor: TAXA_DE_ACEITE },
    { label: "AGUARDANDO RESPOSTA", valor: String(AGUARDANDO_RESPOSTA + criadosAgora) },
    { label: "RECEBIDO NO MÊS", valor: moeda(RECEBIDO_NO_MES) },
  ];
}

/* ------------------------------------------------------------------ *
 * Formatacao e validacao (fronteira de entrada do formulario)
 * ------------------------------------------------------------------ */

/** R$ com centavos so quando existem: "R$ 6.800" / "R$ 1.965,60". */
export function moeda(valor: number): string {
  const casas = Number.isInteger(valor) ? 0 : 2;
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

/** "1.234,56" / "R$ 1.234" -> 1234.56 (pt-BR). Retorna 0 no que nao for valido. */
export function valorEmReais(texto: string): number {
  const limpo = texto.replace(/[^\d,.]/g, "").replace(/\./g, "").replace(",", ".");
  const numero = Number(limpo);
  return Number.isFinite(numero) && numero > 0 ? numero : 0;
}

/** Valida formato E existencia da data (31/02 nao passa). Vazio = sem prazo. */
export function dataValida(data: string): boolean {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data.trim());
  if (!partes) return false;

  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const ano = Number(partes[3]);

  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCDate() === dia && d.getUTCMonth() === mes - 1 && d.getUTCFullYear() === ano;
}

/** Proximo numero da serie: ORC-042 -> ORC-043 (igual ao prototipo). */
export function proximoNumero(itens: readonly Cobranca[]): string {
  const maior = itens.reduce((max, item) => {
    const n = Number(item.numero.replace(/\D/g, ""));
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 0);
  return `ORC-${String(maior + 1).padStart(3, "0")}`;
}

/* ------------------------------------------------------------------ *
 * Criacao + servico de envio
 * ------------------------------------------------------------------ */

/** Dados que o formulario de criacao entrega. */
export interface NovaCobranca {
  cliente: string;
  descricao: string;
  valor: number;
  vencimento: string;
  tipo: TipoCobranca;
  forma: FormaPagamento;
  /** WhatsApp do cliente (só dígitos/livre) — alvo do link e do lembrete. Opcional. */
  telefone: string;
  /** Lembrete de vencimento por WhatsApp — marcado por padrao. */
  lembrete: boolean;
}

/** Lembrete de vencimento JA MARCADO (design_handoff/README.md, tela 5). */
export const LEMBRETE_PADRAO = true;

/** Monta o documento novo. Nasce sempre como "Enviado" (vai por WhatsApp). */
export function criarCobranca(dados: NovaCobranca, itens: readonly Cobranca[]): Cobranca {
  return {
    numero: proximoNumero(itens),
    cliente: dados.cliente.trim(),
    descricao: dados.descricao.trim() || "—",
    tipo: dados.tipo,
    forma: dados.forma,
    valor: dados.valor,
    vencimento: dados.vencimento.trim(),
    status: "Enviado",
  };
}

/**
 * Contrato do envio por WhatsApp. A integracao real (pos-MVP) implementa esta
 * MESMA assinatura e o lembrete vira job de fila (BullMQ) — a UI nao muda
 * (CLAUDE.md: backend externo entra depois, com service mockado de mesma
 * assinatura).
 */
export interface EnvioWhatsApp {
  numero: string;
  cliente: string;
  lembrete: boolean;
}

export interface ServicoWhatsApp {
  enviarDocumento(envio: EnvioWhatsApp): Promise<void>;
}

/** Mock: resolve depois de um respiro, para a UI exercitar o estado "enviando". */
export const whatsappMock: ServicoWhatsApp = {
  enviarDocumento: () =>
    new Promise<void>((resolver) => {
      setTimeout(resolver, 550);
    }),
};
