/**
 * Central de Processos — dados de exemplo tipados (docs/regras-negocio.md).
 *
 * O que a Orbital e o cliente estao construindo juntos, em 4 abas:
 * Projetos (anel de progresso) · Tarefas (checkbox, responsavel, prioridade) ·
 * Arquivos (grid) · Solicitacoes (formulario -> ticket com status).
 *
 * SEED-MIRROR: em runtime as 4 listas vem do DB (contas_projetos/tarefas/
 * arquivos/tickets, via as queries de processos). PROJETOS/TAREFAS/ARQUIVOS/
 * TICKETS aqui sao a referencia canonica que scripts/seed-processos.mjs espelha;
 * `alternarTarefa` (toggle otimista) e `criarTicket` (montagem do titulo/numero)
 * continuam sendo usados. NAO religar a tela a estes consts.
 *
 * Coerencia (docs/regras-negocio.md secao 4) — nunca inventar numero solto:
 *   - A pendencia do Painel "Tarefa: enviar fotos da coleção nova · vence amanhã"
 *     (src/lib/mocks/painel.ts) aponta para /processos: e a tarefa `t1` daqui.
 *     Texto e prazo TEM que continuar batendo.
 *   - "Aprovar 3 criativos" nao e um 3 digitado: vem de CRIATIVOS_AGUARDANDO,
 *     o mesmo numero do badge da sidebar e da coluna do kanban de Criativos.
 *
 * Cores NAO moram aqui: o mock exporta o TOM do design system
 * (informativo/sucesso/atencao/erro/neutro) e a UI traduz para os tokens.
 */
import { CRIATIVOS_AGUARDANDO } from "@/lib/mocks/contas";

export type AbaProcessos = "projetos" | "tarefas" | "arquivos" | "solicitacoes";

export interface Aba {
  chave: AbaProcessos;
  label: string;
}

export const ABAS: readonly Aba[] = [
  { chave: "projetos", label: "Projetos" },
  { chave: "tarefas", label: "Tarefas" },
  { chave: "arquivos", label: "Arquivos" },
  { chave: "solicitacoes", label: "Solicitações" },
];

/* ------------------------------------------------------------------ *
 * Projetos
 * ------------------------------------------------------------------ */

export type StatusProjeto = "Em andamento" | "Em revisão";

export const TOM_STATUS_PROJETO: Record<StatusProjeto, "informativo" | "atencao"> = {
  "Em andamento": "informativo",
  "Em revisão": "atencao",
};

export interface Projeto {
  id: string;
  nome: string;
  /** Quem toca o projeto: "Orbital · Bia", "Merlos · Paula"... */
  responsavel: string;
  /** Prazo curto, como no prototipo: "25/07". */
  prazo: string;
  /** 0 a 100 — alimenta o anel de progresso. */
  progresso: number;
  status: StatusProjeto;
}

export const PROJETOS: readonly Projeto[] = [
  {
    id: "pj1",
    nome: "Landing page · Coleção Inverno",
    responsavel: "Orbital · Bia",
    prazo: "25/07",
    progresso: 65,
    status: "Em andamento",
  },
  {
    id: "pj2",
    nome: "Automação de WhatsApp",
    responsavel: "Orbital · Lucas",
    prazo: "08/08",
    progresso: 40,
    status: "Em andamento",
  },
  {
    id: "pj3",
    nome: "Identidade para embalagens",
    responsavel: "Merlos · Paula",
    prazo: "18/07",
    progresso: 90,
    status: "Em revisão",
  },
];

/* ------------------------------------------------------------------ *
 * Tarefas
 * ------------------------------------------------------------------ */

/** Quem tem que fazer: a agencia ou o cliente. */
export type ResponsavelTarefa = "Agência" | "Cliente";

export const TOM_RESPONSAVEL: Record<ResponsavelTarefa, "primario" | "informativo"> = {
  Agência: "primario",
  Cliente: "informativo",
};

export type Prioridade = "alta" | "media" | "baixa";

export const TOM_PRIORIDADE: Record<Prioridade, "erro" | "atencao" | "neutro"> = {
  alta: "erro",
  media: "atencao",
  baixa: "neutro",
};

/** Texto do aria-label do ponto de prioridade (a cor sozinha nao e acessivel). */
export const ROTULO_PRIORIDADE: Record<Prioridade, string> = {
  alta: "Prioridade alta",
  media: "Prioridade média",
  baixa: "Prioridade baixa",
};

export interface Tarefa {
  id: string;
  texto: string;
  responsavel: ResponsavelTarefa;
  /** "amanhã", "15/07"... */
  prazo: string;
  prioridade: Prioridade;
  concluida: boolean;
}

export const TAREFAS: readonly Tarefa[] = [
  // COERENCIA: esta e a pendencia do Painel (PENDENCIAS[1] de mocks/painel.ts).
  {
    id: "t1",
    texto: "Enviar fotos da coleção nova",
    responsavel: "Cliente",
    prazo: "amanhã",
    prioridade: "alta",
    concluida: false,
  },
  {
    id: "t2",
    texto: `Aprovar ${CRIATIVOS_AGUARDANDO} criativos da Coleção Inverno`,
    responsavel: "Cliente",
    prazo: "15/07",
    prioridade: "alta",
    concluida: false,
  },
  {
    id: "t3",
    texto: "Configurar pixel na Nuvem Shop",
    responsavel: "Agência",
    prazo: "16/07",
    prioridade: "media",
    concluida: false,
  },
  {
    id: "t4",
    texto: "Revisar copy do e-mail de boas-vindas",
    responsavel: "Agência",
    prazo: "20/07",
    prioridade: "baixa",
    concluida: true,
  },
];

/** Alterna a tarefa sem mutar a lista (a UI so troca o item). */
export function alternarTarefa(
  tarefas: readonly Tarefa[],
  id: string,
): readonly Tarefa[] {
  return tarefas.map((t) => (t.id === id ? { ...t, concluida: !t.concluida } : t));
}

/* ------------------------------------------------------------------ *
 * Arquivos
 * ------------------------------------------------------------------ */

export type Extensao = "PNG" | "PDF" | "ZIP";

export const TOM_EXTENSAO: Record<Extensao, "primario" | "erro" | "informativo"> = {
  PNG: "primario",
  PDF: "erro",
  ZIP: "informativo",
};

export interface Arquivo {
  id: string;
  nome: string;
  extensao: Extensao;
  /** Ja formatado em pt-BR: "1,2 MB". */
  tamanho: string;
}

export const ARQUIVOS: readonly Arquivo[] = [
  { id: "a1", nome: "Logo Merlos Store", extensao: "PNG", tamanho: "1,2 MB" },
  { id: "a2", nome: "Brandbook 2026", extensao: "PDF", tamanho: "8,4 MB" },
  { id: "a3", nome: "Contrato de serviço", extensao: "PDF", tamanho: "940 KB" },
  { id: "a4", nome: "Fotos produto · julho", extensao: "ZIP", tamanho: "132 MB" },
];

/* ------------------------------------------------------------------ *
 * Solicitacoes (viram tickets)
 * ------------------------------------------------------------------ */

export type TipoSolicitacao = "Novo criativo" | "Alteração no site" | "Outro";

export const TIPOS_SOLICITACAO: readonly TipoSolicitacao[] = [
  "Novo criativo",
  "Alteração no site",
  "Outro",
];

/** Tipo ja marcado quando o formulario abre (e o que o cliente mais pede). */
export const TIPO_PADRAO: TipoSolicitacao = "Novo criativo";

export type StatusTicket = "Em análise" | "Concluída";

export const TOM_STATUS_TICKET: Record<StatusTicket, "atencao" | "sucesso"> = {
  "Em análise": "atencao",
  Concluída: "sucesso",
};

export interface Ticket {
  numero: number;
  titulo: string;
  /** "aberta em 11/07". */
  data: string;
  status: StatusTicket;
}

export const TICKETS: readonly Ticket[] = [
  {
    numero: 12,
    titulo: "Novo criativo · Story Dia dos Pais",
    data: "aberta em 11/07",
    status: "Em análise",
  },
  {
    numero: 11,
    titulo: "Alteração no site · banner da home",
    data: "aberta em 04/07",
    status: "Concluída",
  },
];

/** Dados que o formulario entrega. `anexo` e so o nome do arquivo escolhido. */
export interface NovaSolicitacao {
  tipo: TipoSolicitacao;
  descricao: string;
  anexo?: string;
}

/** Limite do resumo que vira titulo do ticket. */
const LIMITE_TITULO = 48;

export function proximoTicket(tickets: readonly Ticket[]): number {
  return tickets.reduce((maior, t) => Math.max(maior, t.numero), 0) + 1;
}

/**
 * Monta o ticket. Nasce sempre "Em análise" — o time Orbital ainda vai triar
 * (as Demandas da Central Orbital sao a outra ponta deste mesmo ticket).
 */
export function criarTicket(
  dados: NovaSolicitacao,
  tickets: readonly Ticket[],
  agora: Date,
): Ticket {
  const descricao = dados.descricao.trim().replace(/\s+/g, " ");
  const resumo =
    descricao.length > LIMITE_TITULO
      ? `${descricao.slice(0, LIMITE_TITULO).trimEnd()}…`
      : descricao;

  // Fuso de negócio UTC-3: em PRD o servidor roda em UTC, e sem timeZone o rótulo
  // "aberta em DD/MM" (que é PERSISTIDO) mostraria o dia seguinte à noite.
  const dia = agora.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Sao_Paulo",
  });

  return {
    numero: proximoTicket(tickets),
    titulo: `${dados.tipo} · ${resumo}`,
    data: `aberta em ${dia}`,
    status: "Em análise",
  };
}

/**
 * Contrato do envio da solicitacao. A integracao real (pos-MVP) implementa
 * esta MESMA assinatura — a UI nao muda (CLAUDE.md: backend externo entra
 * depois, com service mockado de mesma assinatura).
 */
export interface ServicoSolicitacoes {
  enviar(solicitacao: NovaSolicitacao): Promise<void>;
}

/** Mock: resolve depois de um respiro, para a UI exercitar o estado "enviando". */
export const solicitacoesMock: ServicoSolicitacoes = {
  enviar: () =>
    new Promise<void>((resolver) => {
      setTimeout(resolver, 550);
    }),
};
