/**
 * Agenda & Lembretes — dados de exemplo tipados (docs/regras-negocio.md secao 6).
 *
 * COERENCIA (nunca redigitar o que ja existe em outra tela):
 *   - Os 3 compromissos de HOJE sao os MESMOS de AGENDA_HOJE (src/lib/mocks/painel.ts):
 *     10:00 Ligacao · Roberto Silva · 15:30 Follow-up · Juliana Rocha · 17:00 Reuniao de
 *     equipe. O titulo e a hora vem de la; aqui so acrescentamos o que a Agenda precisa
 *     a mais (tipo, duracao, pessoa e lembrete).
 *   - Roberto Silva, Juliana Rocha e Grupo Revenda SP sao os mesmos contatos do Funil
 *     e das Conversas. Maria / Joao / Ana sao os mesmos nomes do ranking da Equipe.
 *
 * RBAC (docs/rbac.md): Dono e Gestor veem a agenda de TODOS (com filtro por pessoa).
 * O Vendedor ve SO a propria — mais os compromissos da equipe inteira, dos quais ele
 * participa. O recorte esta em `compromissosVisiveis()`: a MESMA funcao que a server
 * action usara para montar a query quando o banco existir. Esconder na UI nao e
 * seguranca.
 *
 * Lembretes: no MVP o envio e mockado. Na integracao real vira job de fila (BullMQ,
 * FIFO, idempotente) com esta mesma assinatura — a UI nao muda.
 */
import type { Papel } from "@/lib/auth/permissoes";
import { USUARIOS_DA_CONTA } from "@/lib/mocks/configuracoes";
import { AGENDA_HOJE } from "@/lib/mocks/painel";

export type TipoCompromisso = "reuniao" | "follow" | "entrega" | "pessoal";
export type VisaoAgenda = "mes" | "semana" | "dia" | "lista";

export interface Compromisso {
  id: string;
  /** Indice do dia na semana exibida: 0 = SEG 13 ... 6 = DOM 19. */
  dia: number;
  /** Hora em decimal: 15.5 = 15:30. */
  inicio: number;
  /** Duracao em horas: 0.5 = 30 min. */
  duracao: number;
  titulo: string;
  tipo: TipoCompromisso;
  /** Nome de quem participa, ou "Todos" quando e da equipe inteira. */
  pessoa: string;
  /** Lembrete ja configurado, pronto para exibir: "1 hora antes · WhatsApp". */
  lembrete: string;
  /** Endereco ou link da reuniao (opcional). */
  local?: string;
}

/** Compromisso da equipe inteira: todo mundo ve, inclusive o Vendedor. */
export const PESSOA_TODOS = "Todos";

/* ------------------------------------------------------------------ *
 * A semana exibida (a mesma do prototipo hi-fi)
 * ------------------------------------------------------------------ */

export const SEMANA_ROTULO = "13 – 19 de julho de 2026";
export const MES_ROTULO = "Julho de 2026";

/** Segunda a domingo. `numero` = dia do mes, usado pela visao de Mes. */
export const DIAS_DA_SEMANA: readonly { rotulo: string; numero: number }[] = [
  { rotulo: "SEG 13", numero: 13 },
  { rotulo: "TER 14", numero: 14 },
  { rotulo: "QUA 15", numero: 15 },
  { rotulo: "QUI 16", numero: 16 },
  { rotulo: "SEX 17", numero: 17 },
  { rotulo: "SÁB 18", numero: 18 },
  { rotulo: "DOM 19", numero: 19 },
];

/** Hoje = segunda, 13/07/2026 (indice 0 da semana). */
export const HOJE = 0;
export const HOJE_DIA_DO_MES = 13;

/**
 * Grade da visao Semana: das 8h as 19h, 52px por hora.
 * A ultima hora e 19 (nao 18 como o prototipo) para que o compromisso das 18h
 * caiba inteiro em vez de ser cortado pela borda do card.
 */
export const PRIMEIRA_HORA = 8;
export const ULTIMA_HORA = 19;
export const ALTURA_HORA = 52;
export const ALTURA_GRADE = (ULTIMA_HORA - PRIMEIRA_HORA) * ALTURA_HORA;
export const MARCAS_DE_HORA: readonly number[] = [8, 10, 12, 14, 16, 18];

/* ------------------------------------------------------------------ *
 * Tipos: cor + legenda (design-system.md — cor sempre por token)
 * ------------------------------------------------------------------ */

export interface EstiloTipo {
  /** Bolinha da legenda / das listas. */
  dot: string;
  /** Bloco na grade da semana: fundo translucido + barra lateral cheia. */
  bloco: string;
}

export const ESTILO_TIPO: Record<TipoCompromisso, EstiloTipo> = {
  reuniao: { dot: "bg-primario", bloco: "bg-primario/15 border-l-primario" },
  follow: { dot: "bg-ciano", bloco: "bg-ciano/15 border-l-ciano" },
  entrega: { dot: "bg-atencao", bloco: "bg-atencao/15 border-l-atencao" },
  pessoal: { dot: "bg-txt-muted", bloco: "bg-txt-muted/15 border-l-txt-muted" },
};

export const LEGENDA: readonly { tipo: TipoCompromisso; rotulo: string }[] = [
  { tipo: "reuniao", rotulo: "Reunião" },
  { tipo: "follow", rotulo: "Follow-up" },
  { tipo: "entrega", rotulo: "Entrega / prazo" },
  { tipo: "pessoal", rotulo: "Pessoal" },
];

export const VISOES: readonly { chave: VisaoAgenda; rotulo: string }[] = [
  { chave: "mes", rotulo: "Mês" },
  { chave: "semana", rotulo: "Semana" },
  { chave: "dia", rotulo: "Dia" },
  { chave: "lista", rotulo: "Lista" },
];

/** Semana e a visao padrao (design_handoff/README.md, tela 10). */
export const VISAO_PADRAO: VisaoAgenda = "semana";

/* ------------------------------------------------------------------ *
 * Pessoas — filtro (so Dono e Gestor) e participantes do modal
 * ------------------------------------------------------------------ */

export const TODAS_AS_PESSOAS = "todos";

export interface PessoaAgenda {
  /** Chave do filtro: o mesmo texto de `Compromisso.pessoa`. */
  chave: string;
  nome: string;
  iniciais: string;
}

/**
 * Quem aparece no filtro por pessoa e nos participantes do modal, NA ORDEM do
 * prototipo (Maria, João Pereira, Ana + a gestora Paula).
 *
 * Nome e iniciais vem do CADASTRO DA CONTA (src/lib/mocks/configuracoes.ts) —
 * nunca redigitados aqui: se o cadastro mudar, a agenda acompanha.
 */
const INICIAIS_NO_FILTRO: readonly string[] = ["MS", "JP", "AL", "PM"];

export const PESSOAS: readonly PessoaAgenda[] = INICIAIS_NO_FILTRO.flatMap((iniciais) => {
  const usuario = USUARIOS_DA_CONTA.find((u) => u.iniciais === iniciais);
  if (!usuario) return [];
  return [{ chave: primeiroNome(usuario.nome), nome: usuario.nome, iniciais: usuario.iniciais }];
});

function primeiroNome(nome: string): string {
  return nome.split(" ")[0] ?? nome;
}

/**
 * Como o usuario da sessao aparece na agenda (o valor de `Compromisso.pessoa`).
 *
 * Casa pelas INICIAIS com o cadastro da conta — NUNCA pelo primeiro nome: ha
 * DOIS "João" na Merlos Store (o Dono João Melo, JM, e o vendedor João Pereira,
 * JP). Casar por primeiro nome atribuiria o compromisso do Dono ao vendedor —
 * e, quando existir sessao do João Pereira, o recorte de RBAC entregaria a ele
 * a agenda pessoal do Dono. Quem nao esta no filtro (o Dono) entra com o nome
 * completo, que e unico.
 */
export function pessoaDaSessao(iniciais: string, nomeDaSessao: string): string {
  const noFiltro = PESSOAS.find((p) => p.iniciais === iniciais);
  if (noFiltro) return noFiltro.chave;

  const naConta = USUARIOS_DA_CONTA.find((u) => u.iniciais === iniciais);
  return naConta?.nome ?? nomeDaSessao;
}

/** Filtro por pessoa: SO Dono e Gestor (docs/rbac.md, linha "Agenda"). */
export function podeFiltrarPorPessoa(papel: Papel): boolean {
  return papel === "dono" || papel === "gestor";
}

/* ------------------------------------------------------------------ *
 * Os compromissos da semana
 * ------------------------------------------------------------------ */

/** "15:30" -> 15.5. Entrada ja validada (mock ou formulario). */
export function horaDecimal(hora: string): number {
  const partes = /^(\d{1,2}):(\d{2})$/.exec(hora.trim());
  if (!partes) return PRIMEIRA_HORA;
  return Number(partes[1]) + Number(partes[2]) / 60;
}

/** 15.5 -> "15:30". */
export function horaTexto(inicio: number): string {
  const h = Math.floor(inicio);
  const m = Math.round((inicio - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** 0.5 -> "30 min" · 1 -> "1 hora" · 2 -> "2 horas". */
export function duracaoTexto(duracao: number): string {
  const minutos = Math.round(duracao * 60);
  if (minutos < 60) return `${minutos} min`;
  const horas = minutos / 60;
  return horas === 1 ? "1 hora" : `${horas} horas`;
}

/**
 * O que a Agenda sabe A MAIS sobre os compromissos de hoje. Titulo e hora NAO
 * moram aqui: vem de AGENDA_HOJE (src/lib/mocks/painel.ts), na mesma ordem.
 */
const EXTRA_DE_HOJE: readonly Omit<Compromisso, "id" | "dia" | "inicio" | "titulo">[] = [
  { tipo: "follow", duracao: 0.5, pessoa: "Maria", lembrete: "1 hora antes · WhatsApp" },
  { tipo: "follow", duracao: 0.5, pessoa: "Maria", lembrete: "15 min antes · Sistema" },
  { tipo: "reuniao", duracao: 1, pessoa: PESSOA_TODOS, lembrete: "1 hora antes · WhatsApp" },
];

const COMPROMISSOS_DE_HOJE: readonly Compromisso[] = AGENDA_HOJE.flatMap((item, i) => {
  const extra = EXTRA_DE_HOJE[i];
  if (!extra) return [];
  return [
    {
      ...extra,
      id: `ag-hoje-${i}`,
      dia: HOJE,
      inicio: horaDecimal(item.hora),
      titulo: item.texto,
    },
  ];
});

/** Resto da semana (13–19/07/2026) — os mesmos do prototipo hi-fi. */
const RESTO_DA_SEMANA: readonly Compromisso[] = [
  {
    id: "ag-4",
    dia: 1,
    inicio: 11,
    duracao: 1,
    titulo: "Reunião mensal com a Orbital",
    tipo: "reuniao",
    pessoa: "João",
    lembrete: "1 dia antes · WhatsApp",
  },
  {
    id: "ag-5",
    dia: 2,
    inicio: 9,
    duracao: 1,
    titulo: "Prazo · aprovar criativos Coleção Inverno",
    tipo: "entrega",
    pessoa: "João",
    lembrete: "1 dia antes · WhatsApp",
  },
  {
    id: "ag-6",
    dia: 3,
    inicio: 14,
    duracao: 2,
    titulo: "Gravação de conteúdo · loja",
    tipo: "reuniao",
    pessoa: PESSOA_TODOS,
    lembrete: "1 hora antes · WhatsApp",
  },
  {
    id: "ag-7",
    dia: 4,
    inicio: 10.5,
    duracao: 0.5,
    titulo: "Follow-up · Grupo Revenda SP",
    tipo: "follow",
    pessoa: "Maria",
    lembrete: "1 hora antes · WhatsApp",
  },
  {
    id: "ag-8",
    dia: 4,
    inicio: 18,
    duracao: 1,
    titulo: "Pessoal · dentista",
    tipo: "pessoal",
    pessoa: "Ana",
    lembrete: "1 hora antes · Sistema",
  },
];

export const COMPROMISSOS: readonly Compromisso[] = [
  ...COMPROMISSOS_DE_HOJE,
  ...RESTO_DA_SEMANA,
];

/* ------------------------------------------------------------------ *
 * RBAC + filtro
 * ------------------------------------------------------------------ */

/**
 * O recorte de RBAC. Vendedor: SO os proprios compromissos + os da equipe
 * inteira. Nunca ve compromisso de outra pessoa (docs/rbac.md).
 */
export function compromissosVisiveis(
  papel: Papel,
  nomeDoUsuario: string,
  itens: readonly Compromisso[],
): readonly Compromisso[] {
  if (podeFiltrarPorPessoa(papel)) return itens;
  return itens.filter((c) => c.pessoa === nomeDoUsuario || c.pessoa === PESSOA_TODOS);
}

/** Filtro por pessoa da topbar da tela. "todos" (ou papel sem filtro) = tudo. */
export function aplicaFiltroDePessoa(
  itens: readonly Compromisso[],
  pessoa: string,
): readonly Compromisso[] {
  if (pessoa === TODAS_AS_PESSOAS) return itens;
  return itens.filter((c) => c.pessoa === pessoa || c.pessoa === PESSOA_TODOS);
}

/** Ordena por dia e depois por hora — a visao Lista e a de Dia dependem disso. */
export function emOrdem(itens: readonly Compromisso[]): readonly Compromisso[] {
  return [...itens].sort((a, b) => a.dia - b.dia || a.inicio - b.inicio);
}

/* ------------------------------------------------------------------ *
 * Contagem regressiva (painel "Hoje")
 * ------------------------------------------------------------------ */

/** Minutos que faltam para o compromisso comecar. Negativo = ja passou. */
export function minutosAte(compromisso: Compromisso, agora: Date): number {
  const agoraEmMinutos = agora.getHours() * 60 + agora.getMinutes();
  return Math.round(compromisso.inicio * 60 - agoraEmMinutos);
}

/** "em 2 h 15 min" · "em 40 min" · "agora" · "concluído". */
export function contagemRegressiva(minutos: number): string {
  if (minutos <= -15) return "concluído";
  if (minutos <= 0) return "agora";
  if (minutos < 60) return `em ${minutos} min`;

  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto === 0 ? `em ${horas} h` : `em ${horas} h ${resto} min`;
}

/** O proximo compromisso de hoje que ainda vai acontecer. */
export function proximoDeHoje(
  itens: readonly Compromisso[],
  agora: Date,
): Compromisso | null {
  return (
    emOrdem(itens.filter((c) => c.dia === HOJE)).find((c) => minutosAte(c, agora) > 0) ?? null
  );
}

/* ------------------------------------------------------------------ *
 * Criacao de compromisso + envio do lembrete
 * ------------------------------------------------------------------ */

export type QuandoLembrar = "1d" | "1h" | "15m";

export const OPCOES_DE_LEMBRETE: readonly { chave: QuandoLembrar; rotulo: string }[] = [
  { chave: "1d", rotulo: "1 dia antes" },
  { chave: "1h", rotulo: "1 hora antes" },
  { chave: "15m", rotulo: "15 min antes" },
];

/** Antecedência em MINUTOS de cada opção — o que a fila precisa (o rótulo é lossy). */
export const QUANDO_LEMBRAR_MIN: Record<QuandoLembrar, number> = {
  "1d": 1440,
  "1h": 60,
  "15m": 15,
};

/**
 * Padrao do modal de criacao: "1 hora antes, por WhatsApp" JA MARCADO
 * (docs/regras-negocio.md secao 6 — regra de negocio, nao preferencia de UI).
 */
export const LEMBRETE_PADRAO: QuandoLembrar = "1h";
export const CANAL_WHATSAPP_PADRAO = true;
export const CANAL_SISTEMA_PADRAO = true;

export const DURACOES: readonly number[] = [0.25, 0.5, 1, 2];
export const DURACAO_PADRAO = 0.5;

export interface NovoCompromisso {
  titulo: string;
  dia: number;
  inicio: number;
  duracao: number;
  /** Quem participa. Vazio = so quem criou. */
  participantes: readonly string[];
  local: string;
  quandoLembrar: QuandoLembrar;
  porWhatsApp: boolean;
  noSistema: boolean;
}

/** "1 hora antes · WhatsApp" / "15 min antes · Sistema + WhatsApp". */
export function textoDoLembrete(dados: NovoCompromisso): string {
  const quando =
    OPCOES_DE_LEMBRETE.find((o) => o.chave === dados.quandoLembrar)?.rotulo ?? "1 hora antes";
  const canais = [dados.noSistema && "Sistema", dados.porWhatsApp && "WhatsApp"]
    .filter(Boolean)
    .join(" + ");
  return `${quando} · ${canais || "Sistema"}`;
}

/**
 * Monta o compromisso novo. Com mais de um participante ele vira da equipe
 * ("Todos") — assim quem criou continua enxergando o que criou, mesmo sendo
 * Vendedor (que so ve os proprios + os da equipe).
 */
export function criarCompromisso(dados: NovoCompromisso, quemCriou: string): Compromisso {
  const participantes = dados.participantes.length > 0 ? dados.participantes : [quemCriou];
  const pessoa = participantes.length === 1 ? (participantes[0] ?? quemCriou) : PESSOA_TODOS;

  return {
    id: `ag-novo-${Date.now()}`,
    dia: dados.dia,
    inicio: dados.inicio,
    duracao: dados.duracao,
    titulo: dados.titulo.trim() || "Novo compromisso",
    // O prototipo cria todo compromisso novo como Follow-up (nao ha campo de tipo).
    tipo: "follow",
    pessoa,
    lembrete: textoDoLembrete(dados),
    local: dados.local.trim() || undefined,
  };
}

/**
 * Contrato do envio do lembrete. A integracao real (BullMQ + WhatsApp API)
 * implementa esta MESMA assinatura — a UI nao muda (CLAUDE.md).
 */
export interface ServicoLembrete {
  enviarAgora(compromisso: Compromisso): Promise<void>;
}

/** Mock: resolve depois de um respiro, para a UI exercitar o estado "enviando". */
export const lembreteMock: ServicoLembrete = {
  enviarAgora: () =>
    new Promise<void>((resolver) => {
      setTimeout(resolver, 500);
    }),
};

/* ------------------------------------------------------------------ *
 * Entrada do formulario (fronteira: validar sempre)
 * ------------------------------------------------------------------ */

export interface QuandoValidado {
  dia: number;
  inicio: number;
}

/**
 * "14/07/2026 10:00" -> { dia: 1, inicio: 10 }.
 * `null` quando a data nao existe, esta fora da semana exibida ou fora da grade
 * de horarios (8h–19h). A copy do erro fica na tela, nao aqui.
 */
export function validarQuando(texto: string): QuandoValidado | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})$/.exec(texto.trim());
  if (!partes) return null;

  const [, d, m, a, h, min] = partes;
  const dia = Number(d);
  const mes = Number(m);
  const ano = Number(a);
  const hora = Number(h);
  const minuto = Number(min);

  if (mes !== 7 || ano !== 2026) return null;
  if (minuto > 59) return null;

  const indice = DIAS_DA_SEMANA.findIndex((item) => item.numero === dia);
  if (indice < 0) return null;

  const inicio = hora + minuto / 60;
  if (inicio < PRIMEIRA_HORA || inicio > ULTIMA_HORA) return null;

  return { dia: indice, inicio };
}

/**
 * O compromisso INTEIRO precisa caber na grade (8h–19h). Sem isto, "18:00 + 2
 * horas" desenharia o bloco para fora da coluna do dia, vazando do card.
 */
export function cabeNaGrade(inicio: number, duracao: number): boolean {
  return inicio >= PRIMEIRA_HORA && inicio + duracao <= ULTIMA_HORA;
}
