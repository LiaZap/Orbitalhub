/**
 * Dados da tela de Criativos — COERENTES entre telas (docs/regras-negocio.md).
 *
 * Invariantes que nao podem quebrar:
 *   - a coluna "aguardando" tem EXATAMENTE CRIATIVOS_AGUARDANDO (3) cards:
 *     e o badge ambar da sidebar e a 1a pendencia do Painel
 *   - "Imagem · Kit Presente" ja esta em "aprovado": e a atividade recente do
 *     Painel ("Criativo 'Imagem · Kit Presente' aprovado por voce")
 *
 * As COLUNAS daqui sao o fluxo do produto (producao -> aprovacao -> publicacao),
 * NAO as etapas do funil do nicho — essas vivem em src/lib/nichos/presets.ts.
 */
import { CRIATIVOS_AGUARDANDO } from "@/lib/mocks/contas";

export type TipoCriativo = "Imagem" | "Vídeo" | "Carrossel" | "Story";

export type ColunaCriativo = "producao" | "aguardando" | "aprovado" | "publicado";

export const COLUNAS_CRIATIVOS: readonly {
  chave: ColunaCriativo;
  titulo: string;
  destacarContador?: boolean;
}[] = [
  { chave: "producao", titulo: "Em produção" },
  // Contador ambar = a pendencia que o Dono precisa resolver.
  { chave: "aguardando", titulo: "Aguardando aprovação", destacarContador: true },
  { chave: "aprovado", titulo: "Aprovado" },
  { chave: "publicado", titulo: "Publicado" },
];

/** A celebracao e na APROVACAO — nao na ultima coluna. */
export const COLUNA_CELEBRACAO: ColunaCriativo = "aprovado";

export const VERSOES = ["V1", "V2", "V3"] as const;
export type Versao = (typeof VERSOES)[number];
/** O board sempre abre na versao mais recente. */
export const VERSAO_PADRAO: Versao = "V3";

export interface Criativo {
  id: string;
  /** Chave da coluna do kanban (ItemKanban exige `coluna`). */
  coluna: ColunaCriativo;
  titulo: string;
  tipo: TipoCriativo;
  /** Prazo de publicacao, dd/mm. */
  prazo: string;
  campanha: string;
  /** Quem produziu a peca (time Orbital). */
  autor: string;
  autorIniciais: string;
  /** Legenda que vai no post. */
  legenda: string;
}

/** Autor do comentario — define a cor do avatar e o icone do registro. */
export type TomComentario = "voce" | "orbital" | "sistema";

export interface ComentarioCriativo {
  id: string;
  autor: string;
  iniciais: string;
  quando: string;
  texto: string;
  tom: TomComentario;
  /** Numero do pin referenciado na imagem (estilo Figma). */
  pin?: number;
}

export interface PinCriativo {
  n: number;
  /** Posicao em % da largura/altura da imagem. */
  x: number;
  y: number;
  texto: string;
}

/** SEED-MIRROR: em runtime os cards vêm de `contas_criativos` (DB, via
 *  `listarCriativos`); esta lista é o que `scripts/seed-criativos.mjs` espelha e
 *  ainda alimenta o CAMPANHAS (filtro) e o check de coerência do badge abaixo. */
export const CRIATIVOS: readonly Criativo[] = [
  {
    id: "c1",
    coluna: "producao",
    titulo: "Vídeo · Frete grátis SP",
    tipo: "Vídeo",
    prazo: "18/07",
    campanha: "Sempre no ar",
    autor: "Lucas",
    autorIniciais: "LT",
    legenda: "Frete grátis para toda a cidade de São Paulo nas compras acima de R$ 199. Aproveite pelo link da bio.",
  },
  {
    id: "c2",
    coluna: "producao",
    titulo: "Story · Cupom MERLOS10",
    tipo: "Story",
    prazo: "20/07",
    campanha: "Sempre no ar",
    autor: "Bia",
    autorIniciais: "BA",
    legenda: "Primeira compra na Merlos? O cupom MERLOS10 te dá 10% OFF. Arrasta pra cima e escolhe a sua peça.",
  },
  // --- As 3 pecas aguardando aprovacao (badge da sidebar = 3) ---
  {
    id: "c3",
    coluna: "aguardando",
    titulo: "Carrossel · Coleção Inverno",
    tipo: "Carrossel",
    prazo: "15/07",
    campanha: "Coleção Inverno",
    autor: "Lucas",
    autorIniciais: "LT",
    legenda: "A Coleção Inverno chegou na Merlos. Peças em lã merino, do 36 ao 46, com 15% OFF na primeira compra usando o cupom MERLOS10. Corre que é por tempo limitado!",
  },
  {
    id: "c4",
    coluna: "aguardando",
    titulo: "Imagem · Vestido Midi Terracota",
    tipo: "Imagem",
    prazo: "15/07",
    campanha: "Coleção Inverno",
    autor: "Bia",
    autorIniciais: "BA",
    legenda: "O vestido midi terracota que você viu no feed voltou ao estoque · poucas unidades no M e no G. Garanta o seu pelo link da bio.",
  },
  {
    id: "c5",
    coluna: "aguardando",
    titulo: "Vídeo · Depoimento de cliente",
    tipo: "Vídeo",
    prazo: "17/07",
    campanha: "Coleção Inverno",
    autor: "Lucas",
    autorIniciais: "LT",
    legenda: '"Comprei sem esperar muito e virei cliente." A Fernanda contou como foi a experiência com a Merlos. Assista até o final!',
  },
  {
    id: "c6",
    coluna: "aprovado",
    titulo: "Imagem · Kit Presente",
    tipo: "Imagem",
    prazo: "14/07",
    campanha: "Coleção Inverno",
    autor: "Bia",
    autorIniciais: "BA",
    legenda: "Kit Presente Merlos: embalagem, cartão escrito à mão e a peça que ela já queria. Monte o seu pelo link da bio.",
  },
  {
    id: "c7",
    coluna: "publicado",
    titulo: "Carrossel · Liquidação Junho",
    tipo: "Carrossel",
    prazo: "28/06",
    campanha: "Liquidação Junho",
    autor: "Lucas",
    autorIniciais: "LT",
    legenda: "Últimos dias da Liquidação Junho: até 40% OFF nas peças selecionadas. Arraste para ver os looks.",
  },
  {
    id: "c8",
    coluna: "publicado",
    titulo: "Story · Lançamento Inverno",
    tipo: "Story",
    prazo: "01/07",
    campanha: "Coleção Inverno",
    autor: "Bia",
    autorIniciais: "BA",
    legenda: "Hoje é dia de lançamento. A Coleção Inverno entra no ar às 19h — ative o lembrete.",
  },
];

/** Confere a coerencia com a sidebar/Painel na hora do import (dev e build). */
export const AGUARDANDO_APROVACAO = CRIATIVOS.filter((c) => c.coluna === "aguardando").length;
if (AGUARDANDO_APROVACAO !== CRIATIVOS_AGUARDANDO) {
  throw new Error(
    `Coerencia quebrada: ${AGUARDANDO_APROVACAO} criativos aguardando, mas a sidebar mostra ${CRIATIVOS_AGUARDANDO}.`,
  );
}

/** Pins ja marcados na imagem, por criativo. */
export const PINS: Record<string, readonly PinCriativo[]> = {
  c3: [{ n: 1, x: 62, y: 38, texto: "Trocar o fundo para o terracota da coleção" }],
};

/** Comentarios da revisao, por criativo. Pin numerado referencia o ponto na imagem. */
export const COMENTARIOS: Record<string, readonly ComentarioCriativo[]> = {
  c3: [
    {
      id: "cm1",
      autor: "Lucas · Orbital",
      iniciais: "LT",
      quando: "10/07 16:20",
      tom: "orbital",
      texto: "Subimos a V3 com o dourado mais quente, como combinado na call.",
    },
    {
      id: "cm2",
      autor: "Você",
      iniciais: "JM",
      quando: "10/07 17:02",
      tom: "voce",
      pin: 1,
      texto: "Trocar o fundo para o terracota da coleção",
    },
  ],
  c4: [
    {
      id: "cm3",
      autor: "Bia · Orbital",
      iniciais: "BA",
      quando: "11/07 10:05",
      tom: "orbital",
      texto: "Foto nova do vestido midi, já com o ajuste de luz.",
    },
  ],
  c5: [
    {
      id: "cm4",
      autor: "Lucas · Orbital",
      iniciais: "LT",
      quando: "11/07 15:40",
      tom: "orbital",
      texto: "Depoimento da Fernanda, 32s. Legendas embutidas.",
    },
  ],
  c6: [
    {
      id: "cm5",
      autor: "Registro do sistema",
      iniciais: "✓",
      quando: "hoje 09:14",
      tom: "sistema",
      // Mesmo formato do log gerado na aprovacao ({nome} + data + hora). A data
      // e "hoje" para bater com a atividade recente do Painel ("hoje, 09:14").
      texto: "Aprovado por João hoje às 09:14. Liberado para publicação.",
    },
  ],
};

export const TODAS_AS_CAMPANHAS = "Todas as campanhas";

/** Lista para o filtro do topo, sem repetir campanha. */
export const CAMPANHAS: readonly string[] = [
  TODAS_AS_CAMPANHAS,
  ...Array.from(new Set(CRIATIVOS.map((c) => c.campanha))),
];

/** dd/mm — usado no comentario de auditoria (so em handler, nunca no render SSR). */
export function dataCurta(agora: Date): string {
  const dia = String(agora.getDate()).padStart(2, "0");
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}`;
}

/** hh:mm. */
export function horaCurta(agora: Date): string {
  const h = String(agora.getHours()).padStart(2, "0");
  const m = String(agora.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}
