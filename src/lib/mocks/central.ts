/**
 * Central Orbital (app admin da agencia) — dados COMPARTILHADOS entre as telas.
 * Fonte unica: MRR da agencia = soma dos planos das contas (docs/regras-negocio.md).
 * Cada tela da Central importa daqui; nunca redigitar um destes numeros.
 */

export type SaudeConta = "ok" | "atencao" | "risco";
export type StatusPagamento = "Em dia" | "Atrasado";
export type StatusFatura = "Paga" | "Aberta" | "Atrasada";

export interface ContaCliente {
  id: string;
  nome: string;
  iniciais: string;
  /** Cor do avatar — sempre um token da marca, nunca hex. */
  cor: string;
  segmento: string; // chave de nicho (varejo, escola, ...)
  plano: string; // nome do plano (casa com PLANOS[].nome)
  mrr: number;
  usuarios: number;
  desde: string;
  saude: SaudeConta;
  saudeMsg?: string;
  pagamento: StatusPagamento;
  proximaCobranca: string;
  fatura: StatusFatura;
  faturaVenc: string;
}

/**
 * Avatares usam os tokens; a ordem segue o prototipo (hue mapeado p/ token).
 * SEED-MIRROR: em runtime a Central lê `central_contas` do DB (via
 * `listarContasClientes`) — tanto a lista de contas quanto os agregados
 * (mrrTotal/usuariosTotal/contasNoPlano/historicoMrr, funções abaixo, que
 * recebem a lista vinda do DB). Esta const é só o que
 * `scripts/seed-central-contas.mjs` espelha; não alimenta nada em runtime.
 */
export const CONTAS: readonly ContaCliente[] = [
  {
    id: "c1", nome: "Merlos Store", iniciais: "MS", cor: "var(--primario)", segmento: "varejo",
    plano: "Órbita Completa", mrr: 1490, usuarios: 5, desde: "mar/2025", saude: "ok",
    pagamento: "Em dia", proximaCobranca: "05/08", fatura: "Paga", faturaVenc: "paga em 05/07",
  },
  {
    id: "c2", nome: "Escola Novo Saber", iniciais: "NS", cor: "var(--sucesso)", segmento: "escola",
    plano: "Órbita Completa", mrr: 1490, usuarios: 8, desde: "jan/2026", saude: "ok",
    pagamento: "Em dia", proximaCobranca: "01/08", fatura: "Paga", faturaVenc: "paga em 01/07",
  },
  {
    id: "c3", nome: "AutoPeças Silva", iniciais: "AS", cor: "var(--atencao)", segmento: "autopecas",
    plano: "Essencial", mrr: 890, usuarios: 4, desde: "mai/2026", saude: "ok",
    pagamento: "Atrasado", proximaCobranca: "venceu 10/07", fatura: "Atrasada", faturaVenc: "venceu 10/07",
  },
  {
    id: "c4", nome: "Clínica Vitalle", iniciais: "CV", cor: "var(--ciano)", segmento: "clinica",
    plano: "Essencial", mrr: 890, usuarios: 3, desde: "set/2025", saude: "ok",
    pagamento: "Em dia", proximaCobranca: "03/08", fatura: "Paga", faturaVenc: "paga em 03/07",
  },
  {
    id: "c5", nome: "Rota 66 Burger", iniciais: "R6", cor: "var(--erro)", segmento: "restaurante",
    plano: "Essencial", mrr: 890, usuarios: 4, desde: "jun/2026", saude: "atencao",
    saudeMsg: "WhatsApp desconectado", pagamento: "Em dia", proximaCobranca: "08/08",
    fatura: "Aberta", faturaVenc: "vence 18/07",
  },
];

export interface PlanoHub {
  id: string;
  nome: string;
  preco: number;
  modulos: readonly string[];
}

/** Todos os modulos toggáveis por plano (na ordem do editor). */
export const MODULOS_HUB: readonly string[] = [
  "Painel", "Conversas", "Funil", "Cobranças", "Anúncios", "Vendas", "Financeiro",
  "Equipe", "Agenda", "Criativos", "Processos", "Academy", "White-label dedicado",
];

/** SEED-MIRROR: em runtime o catálogo vem de `central_planos` (DB, via
 *  `listarPlanos`); esta lista é o que `scripts/seed-central-planos.mjs` espelha. */
export const PLANOS: readonly PlanoHub[] = [
  { id: "p1", nome: "Essencial", preco: 890,
    modulos: ["Painel", "Conversas", "Funil", "Agenda", "Criativos", "Academy"] },
  { id: "p2", nome: "Órbita Completa", preco: 1490,
    modulos: ["Painel", "Conversas", "Funil", "Cobranças", "Anúncios", "Vendas", "Financeiro",
      "Equipe", "Agenda", "Criativos", "Processos", "Academy"] },
  { id: "p3", nome: "Enterprise", preco: 2900, modulos: MODULOS_HUB },
];

/**
 * Agregados da agência — FUNÇÕES sobre a LISTA RECEBIDA (as contas vêm do DB via
 * `listarContasClientes`; nunca de `CONTAS` const). Editar uma conta no banco move
 * o MRR/usuários na hora. `CONTAS` acima é só seed-mirror.
 */
export function mrrTotal(contas: readonly ContaCliente[]): number {
  return contas.reduce((soma, c) => soma + c.mrr, 0); // seed: 5.650
}
export function mrrEmAtraso(contas: readonly ContaCliente[]): number {
  return contas.filter((c) => c.pagamento === "Atrasado").reduce((s, c) => s + c.mrr, 0);
}
export function usuariosTotal(contas: readonly ContaCliente[]): number {
  return contas.reduce((s, c) => s + c.usuarios, 0);
}

/** Quantas contas usam cada plano (alimenta o MRR por plano na tela Planos). */
export function contasNoPlano(contas: readonly ContaCliente[], nomePlano: string): number {
  return contas.filter((c) => c.plano === nomePlano).length;
}

export type TipoDemanda = "Criativo" | "Site" | "Urgente" | "Suporte";
export type StatusDemanda = "Aberta" | "Em atendimento" | "Resolvida";

export interface Demanda {
  id: string;
  conta: string;
  iniciais: string;
  cor: string;
  titulo: string;
  tipo: TipoDemanda;
  status: StatusDemanda;
  quando: string;
  responsavel: string | null;
}

/** SEED-MIRROR: em runtime vêm de `central_demandas` (DB, via `listarDemandas`);
 *  esta lista é o que `scripts/seed-central-demandas.mjs` espelha. */
export const DEMANDAS: readonly Demanda[] = [
  { id: "t1", conta: "Merlos Store", iniciais: "MS", cor: "var(--primario)",
    titulo: "Novo criativo · Story Dia dos Pais", tipo: "Criativo", status: "Aberta",
    quando: "hoje, 09:20", responsavel: null },
  { id: "t2", conta: "Escola Novo Saber", iniciais: "NS", cor: "var(--sucesso)",
    titulo: "Atualizar landing de matrículas 2027", tipo: "Site", status: "Aberta",
    quando: "ontem", responsavel: null },
  { id: "t3", conta: "Rota 66 Burger", iniciais: "R6", cor: "var(--erro)",
    titulo: "Reconectar o WhatsApp da conta", tipo: "Urgente", status: "Em atendimento",
    quando: "há 2 dias", responsavel: "Lucas" },
  { id: "t4", conta: "Clínica Vitalle", iniciais: "CV", cor: "var(--ciano)",
    titulo: "Dúvida no relatório de anúncios", tipo: "Suporte", status: "Resolvida",
    quando: "10/07", responsavel: "Bia" },
];

export interface Prospect {
  id: string;
  nome: string;
  /** Indice da etapa 0..3 no funil de prospeccao da agencia. */
  etapa: number;
  mrrPotencial: number;
  origem: string;
  responsavel: string;
  quando: string;
}

/** Etapas do funil DA AGENCIA (venda de plano — nao confundir com o funil do cliente). */
export const ETAPAS_FUNIL_AGENCIA: readonly string[] = [
  "Prospecção", "Reunião feita", "Proposta enviada", "Fechado",
];

/** SEED-MIRROR: em runtime vêm de `central_prospects` (DB, via `listarProspects`);
 *  esta lista é o que `scripts/seed-central-prospects.mjs` espelha. */
export const PROSPECTS: readonly Prospect[] = [
  { id: "a1", nome: "Ateliê Bella", etapa: 0, mrrPotencial: 890, origem: "Indicação", responsavel: "Lucas", quando: "há 1 dia" },
  { id: "a2", nome: "Pet Shop Amigo Fiel", etapa: 0, mrrPotencial: 890, origem: "Instagram", responsavel: "Bia", quando: "há 2 dias" },
  { id: "a3", nome: "Academia Corpo & Foco", etapa: 1, mrrPotencial: 1490, origem: "Anúncio", responsavel: "Lucas", quando: "há 4 dias" },
  { id: "a4", nome: "Imobiliária Horizonte", etapa: 2, mrrPotencial: 2900, origem: "Indicação", responsavel: "Lucas", quando: "há 3 dias" },
  { id: "a5", nome: "Restaurante Sabor & Arte", etapa: 2, mrrPotencial: 890, origem: "WhatsApp", responsavel: "Bia", quando: "há 6 dias" },
  { id: "a6", nome: "Clínica Bem Viver", etapa: 3, mrrPotencial: 1490, origem: "Indicação", responsavel: "Lucas", quando: "ontem" },
];

/** MRR potencial no funil = soma dos prospects ainda nao fechados. */
export const MRR_POTENCIAL = PROSPECTS.filter((p) => p.etapa < 3).reduce(
  (s, p) => s + p.mrrPotencial, 0,
);

/** Taxa de fechamento do funil da agencia (90d) — valor do prototipo hi-fi (agKpis). */
export const TAXA_FECHAMENTO_90D = "41%";

/* ------------------------------------------------------------------ *
 * Evolucao do MRR por plano (grafico "Analytics Performance" do Figma)
 * ------------------------------------------------------------------ */

export interface PlanoDoMrr {
  plano: string;
  cor: string;
}

/** Os 3 planos como categorias empilhadas (do menor ao maior ticket). */
export const PLANOS_DO_MRR: readonly PlanoDoMrr[] = [
  { plano: "Essencial", cor: "var(--ciano)" },
  { plano: "Órbita Completa", cor: "var(--primario)" },
  { plano: "Enterprise", cor: "var(--violet-soft)" },
];

export interface MrrDoAno {
  ano: number;
  /** MRR por plano naquele ano, na ordem de PLANOS_DO_MRR. */
  porPlano: readonly number[];
}

/** MRR atual por plano = soma do `mrr` das contas naquele plano (coerente com
 *  mrrTotal; usa o valor STORE de cada conta, não o preço do catálogo). */
function mrrAtual(contas: readonly ContaCliente[]): readonly number[] {
  return PLANOS_DO_MRR.map((p) =>
    contas.filter((c) => c.plano === p.plano).reduce((s, c) => s + c.mrr, 0),
  );
}

/**
 * Historia do MRR por plano. 2024/2025 sao ILUSTRATIVOS (a agencia crescendo);
 * 2026 e o mes atual, DERIVADO das contas recebidas (fonte da verdade = DB).
 */
export function historicoMrr(contas: readonly ContaCliente[]): readonly MrrDoAno[] {
  return [
    { ano: 2024, porPlano: [1780, 1490, 0] },
    { ano: 2025, porPlano: [2670, 1490, 0] },
    { ano: 2026, porPlano: mrrAtual(contas) },
  ];
}
