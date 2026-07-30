/**
 * Presets de segmento (white-label profundo) — docs/regras-negocio.md.
 *
 * O preset e configuracao POR CONTA (tenant). NUNCA hardcodar nomes de etapa,
 * de funil ou do modulo de cobranca em tela alguma: leia sempre daqui.
 */

export type Nicho =
  | "varejo"
  | "escola"
  | "autopecas"
  | "clinica"
  | "imobiliaria"
  | "academia"
  | "restaurante"
  | "servicos";

export interface PresetNicho {
  /** Nome do segmento exibido ao usuario. */
  label: string;
  /** Titulo do modulo de funil (CRM). */
  funil: string;
  /** As 4 etapas do kanban do funil. */
  etapas: readonly [string, string, string, string];
  /** Como o modulo de cobranca aparece NA SIDEBAR. */
  cobrancaNav: string;
  /** Titulo da tela de cobranca. */
  cobrancaTitulo: string;
  /** Verbo/documento do botao de criacao. */
  documento: string;
  /** Placeholder de exemplo nos formularios. */
  detalhePlaceholder: string;
}

export const NICHOS: Record<Nicho, PresetNicho> = {
  varejo: {
    label: "E-commerce & Varejo",
    funil: "Funil de vendas",
    etapas: ["Lead novo", "Em conversa", "Pedido em aberto", "Venda feita"],
    cobrancaNav: "Cobranças",
    cobrancaTitulo: "Cobranças & Orçamentos",
    documento: "Nova cobrança",
    detalhePlaceholder: "Ex.: Vestido midi terracota · M",
  },
  escola: {
    label: "Escola & Educação",
    funil: "Funil de matrículas",
    etapas: ["Interessado", "Visita agendada", "Proposta enviada", "Matriculado"],
    cobrancaNav: "Mensalidades",
    cobrancaTitulo: "Matrículas & Mensalidades",
    documento: "Nova matrícula",
    detalhePlaceholder: "Ex.: Ensino Fundamental I · 1 filho",
  },
  autopecas: {
    label: "Autopeças & Oficina",
    funil: "Funil de orçamentos",
    etapas: ["Cotação recebida", "Orçamento enviado", "Em negociação", "Venda fechada"],
    cobrancaNav: "Orçamentos",
    cobrancaTitulo: "Orçamentos",
    documento: "Novo orçamento",
    detalhePlaceholder: "Ex.: Gol G7 · filtros + pastilhas",
  },
  clinica: {
    label: "Clínica & Saúde",
    funil: "Funil de pacientes",
    etapas: ["Contato", "Avaliação agendada", "Plano proposto", "Paciente ativo"],
    cobrancaNav: "Planos",
    cobrancaTitulo: "Planos & Cobranças",
    documento: "Novo plano",
    detalhePlaceholder: "Ex.: Avaliação ortodôntica",
  },
  imobiliaria: {
    label: "Imobiliária",
    funil: "Funil de negociações",
    etapas: ["Lead", "Visita agendada", "Proposta feita", "Contrato assinado"],
    cobrancaNav: "Propostas",
    cobrancaTitulo: "Propostas & Reservas",
    documento: "Nova proposta",
    detalhePlaceholder: "Ex.: Apto 2 dorm · Pinheiros",
  },
  academia: {
    label: "Academia & Fitness",
    funil: "Funil de matrículas",
    etapas: ["Lead", "Aula experimental", "Plano proposto", "Aluno ativo"],
    cobrancaNav: "Planos",
    cobrancaTitulo: "Planos & Mensalidades",
    documento: "Novo plano",
    detalhePlaceholder: "Ex.: Musculação · plano anual",
  },
  restaurante: {
    label: "Restaurante & Food",
    funil: "Funil de eventos & pedidos",
    etapas: ["Contato", "Degustação agendada", "Proposta enviada", "Evento fechado"],
    cobrancaNav: "Orçamentos",
    cobrancaTitulo: "Orçamentos de Eventos",
    documento: "Novo orçamento",
    detalhePlaceholder: "Ex.: Casamento · 120 convidados",
  },
  servicos: {
    label: "Serviços & Agências",
    funil: "Funil de propostas",
    etapas: ["Lead", "Reunião feita", "Proposta enviada", "Contrato fechado"],
    cobrancaNav: "Propostas",
    cobrancaTitulo: "Propostas & Contratos",
    documento: "Nova proposta",
    detalhePlaceholder: "Ex.: Site institucional",
  },
};

export function preset(nicho: Nicho): PresetNicho {
  return NICHOS[nicho];
}
