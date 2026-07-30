/**
 * Conversas (WhatsApp) — dados de exemplo tipados.
 * Usado pelo Painel do Vendedor e pela tela de Conversas. Fonte unica:
 * nao duplicar esta lista em tela nenhuma (docs/regras-negocio.md).
 */
import type { Papel } from "@/lib/auth/permissoes";

export type EtiquetaConversa = "Lead novo" | "Orçamento" | "Pós-venda";
export type StatusConversa = "Aberta" | "Aguardando" | "Resolvida";
/** Canal de origem do contato (inbox multicanal). */
export type CanalConversa = "whatsapp" | "instagram" | "facebook";

export interface PedidoContato {
  id: string;
  data: string;
  valor: string;
  status: string;
}

export interface Conversa {
  /** String para casar com o uuid do banco (o inbox real le do Postgres). */
  id: string;
  canal: CanalConversa;
  nome: string;
  iniciais: string;
  /** Cor do avatar translucido. Sempre um token de cor da marca. */
  cor: string;
  previa: string;
  hora: string;
  naoLidas: number;
  etiqueta: EtiquetaConversa;
  /** Nome de quem atende. `null` = nao atribuida. */
  atribuidaA: string | null;
  status: StatusConversa;
  telefone: string;
  pedidos: PedidoContato[];
  compromisso: string | null;
}

export const CONVERSAS: readonly Conversa[] = [
  {
    id: "1",
    canal: "whatsapp",
    nome: "Carla Mendes",
    iniciais: "CM",
    cor: "var(--primario)",
    previa: "Perfeito! Quanto fica com frete para Pinheiros?",
    hora: "09:42",
    naoLidas: 2,
    etiqueta: "Lead novo",
    atribuidaA: null,
    status: "Aberta",
    telefone: "+55 11 98765-4321",
    pedidos: [],
    compromisso: null,
  },
  {
    id: "2",
    canal: "whatsapp",
    nome: "Roberto Silva",
    iniciais: "RS",
    cor: "var(--ciano)",
    previa: "Pode fazer por R$ 250 as duas?",
    hora: "09:30",
    naoLidas: 0,
    etiqueta: "Orçamento",
    atribuidaA: "Maria Santos",
    status: "Aguardando",
    telefone: "+55 11 97654-1098",
    pedidos: [],
    compromisso: "Ligação · proposta atacado · amanhã, 10:00",
  },
  {
    id: "3",
    canal: "whatsapp",
    nome: "Fernanda Costa",
    iniciais: "FC",
    cor: "var(--sucesso)",
    previa: "Chegou tudo certinho, obrigada!",
    hora: "09:12",
    naoLidas: 0,
    etiqueta: "Pós-venda",
    atribuidaA: "Ana Lima",
    status: "Resolvida",
    telefone: "+55 11 96543-2187",
    pedidos: [
      { id: "Pedido #4310", data: "05/07 · Nuvem Shop", valor: "R$ 189,90", status: "Entregue" },
      { id: "Pedido #4188", data: "12/06 · Shopee", valor: "R$ 96,50", status: "Entregue" },
    ],
    compromisso: null,
  },
  {
    id: "4",
    canal: "whatsapp",
    nome: "Grupo Revenda SP",
    iniciais: "GR",
    cor: "var(--atencao)",
    previa: "Precisamos da tabela de atacado atualizada",
    hora: "ontem",
    naoLidas: 1,
    etiqueta: "Orçamento",
    atribuidaA: null,
    status: "Aberta",
    telefone: "+55 11 95432-7766",
    pedidos: [],
    compromisso: null,
  },
  {
    id: "5",
    canal: "whatsapp",
    nome: "Juliana Rocha",
    iniciais: "JR",
    cor: "var(--primario)",
    previa: "Tem no tamanho M?",
    hora: "ontem",
    naoLidas: 0,
    etiqueta: "Lead novo",
    atribuidaA: "Maria Santos",
    status: "Aberta",
    telefone: "+55 11 94321-5544",
    pedidos: [],
    compromisso: null,
  },
  {
    id: "6",
    canal: "whatsapp",
    nome: "Pedro Alves",
    iniciais: "PA",
    cor: "var(--sucesso)",
    previa: "Como faço a troca?",
    hora: "ontem",
    naoLidas: 0,
    etiqueta: "Pós-venda",
    atribuidaA: "João Pereira",
    status: "Aguardando",
    telefone: "+55 11 93210-8899",
    pedidos: [
      { id: "Pedido #4295", data: "01/07 · TikTok Shop", valor: "R$ 149,00", status: "Entregue" },
    ],
    compromisso: null,
  },
];

/** Conversas em aberto de um atendente (usado no Painel do Vendedor). */
export function conversasDe(atendente: string): readonly Conversa[] {
  return CONVERSAS.filter((c) => c.atribuidaA === atendente && c.status !== "Resolvida");
}

/* ==========================================================================
   CHAT — mensagens, notas internas e respostas rapidas
   ========================================================================== */

/**
 * `recebida` = balao a esquerda (cliente) · `enviada` = balao a direita (loja)
 * `nota` = NOTA INTERNA ambar: so a equipe ve, NUNCA vai para o cliente
 * (docs/regras-negocio.md, secao 7).
 */
export type AutorMensagem = "recebida" | "enviada" | "nota";

export interface Mensagem {
  id: number;
  autor: AutorMensagem;
  texto: string;
  hora: string;
}

/** Mensagens por conversa (chave = `Conversa.id`). */
export const MENSAGENS: Readonly<Record<number, readonly Mensagem[]>> = {
  1: [
    {
      id: 101,
      autor: "recebida",
      texto:
        "Oi! Vi o anúncio do vestido midi terracota no Instagram. Ainda tem no tamanho M?",
      hora: "09:38",
    },
    {
      id: 102,
      autor: "enviada",
      texto:
        "Olá, Carla! Tudo bem? Temos sim · o último M do terracota acabou de voltar ao estoque.",
      hora: "09:40",
    },
    { id: 103, autor: "recebida", texto: "Perfeito! Quanto fica com frete para Pinheiros?", hora: "09:42" },
    {
      id: 104,
      autor: "nota",
      texto:
        "Cliente veio da campanha Coleção Inverno. Oferecer o cupom MERLOS10 se pedir desconto.",
      hora: "09:43",
    },
  ],
  2: [
    {
      id: 201,
      autor: "recebida",
      texto: "Gostei da saia plissada e da blusa de tricô. Pode fazer por R$ 250 as duas?",
      hora: "09:28",
    },
    {
      id: 202,
      autor: "enviada",
      texto: "Bom dia, Roberto! Consigo fazer R$ 268 no PIX · já com frete incluso. Fechamos?",
      hora: "09:30",
    },
  ],
  3: [
    { id: 301, autor: "enviada", texto: "Oi, Fernanda! Seu pedido #4310 saiu para entrega hoje.", hora: "ontem" },
    { id: 302, autor: "recebida", texto: "Chegou tudo certinho, obrigada!", hora: "09:12" },
    { id: 303, autor: "enviada", texto: "Que ótimo! Qualquer coisa é só chamar. Bom uso!", hora: "09:14" },
  ],
  4: [
    {
      id: 401,
      autor: "recebida",
      texto: "Bom dia! Somos revendedores na zona sul. Precisamos da tabela de atacado atualizada.",
      hora: "ontem",
    },
  ],
  5: [
    { id: 501, autor: "recebida", texto: "Tem no tamanho M?", hora: "ontem" },
    {
      id: 502,
      autor: "enviada",
      texto: "Oi, Juliana! Qual peça você viu? Me manda um print que eu confirmo o estoque.",
      hora: "ontem",
    },
  ],
  6: [
    { id: 601, autor: "recebida", texto: "Como faço a troca?", hora: "ontem" },
    {
      id: 602,
      autor: "enviada",
      texto: "Oi, Pedro! A troca é gratuita em até 30 dias. Vou te enviar a etiqueta de postagem.",
      hora: "ontem",
    },
  ],
};

export interface RespostaRapida {
  rotulo: string;
  texto: string;
}

/** Chips acima do campo de digitacao. */
export const RESPOSTAS_RAPIDAS: readonly RespostaRapida[] = [
  { rotulo: "Saudação", texto: "Olá! Tudo bem? Em que posso ajudar?" },
  {
    rotulo: "Tabela de preços",
    texto: "Segue nossa tabela de preços atualizada. Qualquer dúvida, é só chamar!",
  },
  {
    rotulo: "Cupom primeira compra",
    texto: "Na primeira compra você tem 10% OFF com o cupom MERLOS10.",
  },
];

/** Anotacoes livres do painel do contato (chave = `Conversa.id`). */
export const ANOTACOES: Readonly<Record<number, string>> = {
  3: "Prefere receber novidades por WhatsApp, não por e-mail.",
};

/** Origem do contato quando ainda nao ha compras (painel do contato). */
export const CAMPANHA_DE_ORIGEM = "Coleção Inverno";

/** Sessao do numero conectado — mostrada no modal de conexao do WhatsApp. */
export const CONEXAO_WHATSAPP = {
  numero: "+55 11 4002-8922",
  conta: "Merlos Store",
  pareadoEm: "02/07",
} as const;

/* ==========================================================================
   RBAC — quem ve o que (docs/rbac.md)
   ========================================================================== */

/** Atendentes da loja. Mesmos nomes das vendas atribuidas (coerencia de dados). */
export const ATENDENTES: readonly string[] = ["Maria Santos", "João Pereira", "Ana Lima"];

/**
 * Nome COMPLETO do usuario logado, como aparece em `Conversa.atribuidaA`.
 * Coerencia de dados: sao exatamente os nomes da equipe da conta de exemplo
 * (Configuracoes > Usuarios do prototipo) — nunca inventar nome novo aqui.
 */
const NOME_NA_FILA: Record<Papel, string> = {
  dono: "João Melo",
  gestor: "Paula Merlos",
  vendedor: "Maria Santos",
  orbital: "Lucas Tavares",
};

export function nomeDoAtendente(papel: Papel): string {
  return NOME_NA_FILA[papel];
}

/** Dono e Gestor veem todas as conversas; Vendedor, nao. */
export function vePainelCompleto(papel: Papel): boolean {
  return papel === "dono" || papel === "gestor";
}

/**
 * Conversas que o papel PODE VER.
 * Vendedor: SO as proprias + as nao atribuidas. Ver conversa de outro atendente
 * e vazamento — por isso a lista ja sai filtrada, nunca so escondida na UI.
 * A UI filtrar NAO e seguranca: a server action revalida sessao + tenant.
 */
export function conversasVisiveis(papel: Papel, conversas: readonly Conversa[]): Conversa[] {
  if (vePainelCompleto(papel)) return [...conversas];
  const eu = nomeDoAtendente(papel);
  return conversas.filter((c) => c.atribuidaA === eu || c.atribuidaA === null);
}

export type FiltroConversa = "minhas" | "nao-atribuidas" | "todas";

export interface OpcaoFiltro {
  chave: FiltroConversa;
  rotulo: string;
}

/**
 * Vendedor so ve os dois primeiros filtros (docs/regras-negocio.md, secao 7):
 * "Todas" nao faria sentido para quem nunca ve a fila inteira.
 */
export function filtrosDoPapel(papel: Papel): readonly OpcaoFiltro[] {
  const base: OpcaoFiltro[] = [
    { chave: "minhas", rotulo: "Minhas" },
    { chave: "nao-atribuidas", rotulo: "Não atribuídas" },
  ];
  if (vePainelCompleto(papel)) base.push({ chave: "todas", rotulo: "Todas" });
  return base;
}

/** Filtro que abre por padrao: Vendedor cai em "Minhas". */
export function filtroPadrao(papel: Papel): FiltroConversa {
  return vePainelCompleto(papel) ? "todas" : "minhas";
}

/** Aplica filtro + busca por nome sobre as conversas JA visiveis para o papel. */
export function aplicaFiltro(
  conversas: readonly Conversa[],
  filtro: FiltroConversa,
  papel: Papel,
  busca: string,
): Conversa[] {
  const eu = nomeDoAtendente(papel);
  const termo = busca.trim().toLowerCase();

  return conversas.filter((c) => {
    const passaFiltro =
      filtro === "todas"
        ? true
        : filtro === "minhas"
          ? c.atribuidaA === eu
          : c.atribuidaA === null;
    const passaBusca = termo === "" || c.nome.toLowerCase().includes(termo);
    return passaFiltro && passaBusca;
  });
}
