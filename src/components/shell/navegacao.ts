import {
  CalendarBlank,
  ChartBar,
  ChatCircle,
  CurrencyDollar,
  Faders,
  Funnel,
  GraduationCap,
  Image,
  ListBullets,
  Receipt,
  SquaresFour,
  Stack,
  Storefront,
  UsersThree,
  type Icon,
} from "@phosphor-icons/react";

import type { Modulo, ModuloCentral } from "@/lib/auth/permissoes";

/**
 * Definicao da navegacao. A VISIBILIDADE nao mora aqui: a sidebar cruza esta
 * lista com `modulosVisiveis(papel)` de src/lib/auth/permissoes.ts (fonte unica).
 *
 * Icones: Phosphor no peso "duotone" (Bulk), a identidade visual do Hub.
 */
export interface ItemNav {
  modulo: Modulo | ModuloCentral;
  label: string;
  href: string;
  icone: Icon;
}

/** Grupo da sidebar. `label` ausente = grupo principal (topo, sem rótulo). */
export interface GrupoNav {
  label?: string;
  itens: readonly ItemNav[];
}

// --- Itens do portal ---
const PAINEL: ItemNav = { modulo: "painel", label: "Painel", href: "/painel", icone: SquaresFour };
const CONVERSAS: ItemNav = { modulo: "conversas", label: "Conversas", href: "/conversas", icone: ChatCircle };
const FUNIL: ItemNav = { modulo: "funil", label: "Funil", href: "/funil", icone: Funnel };
// O label de "cobrancas" e SOBRESCRITO pelo preset de nicho do tenant.
const COBRANCAS: ItemNav = { modulo: "cobrancas", label: "Cobranças", href: "/cobrancas", icone: Receipt };
const ANUNCIOS: ItemNav = { modulo: "anuncios", label: "Anúncios", href: "/anuncios", icone: ChartBar };
const VENDAS: ItemNav = { modulo: "vendas", label: "Vendas", href: "/vendas", icone: Storefront };
const FINANCEIRO: ItemNav = { modulo: "financeiro", label: "Financeiro", href: "/financeiro", icone: CurrencyDollar };
const EQUIPE: ItemNav = { modulo: "equipe", label: "Equipe", href: "/equipe", icone: UsersThree };
const AGENDA: ItemNav = { modulo: "agenda", label: "Agenda", href: "/agenda", icone: CalendarBlank };
const CRIATIVOS: ItemNav = { modulo: "criativos", label: "Criativos", href: "/criativos", icone: Image };
const PROCESSOS: ItemNav = { modulo: "processos", label: "Processos", href: "/processos", icone: ListBullets };
const ACADEMY: ItemNav = { modulo: "academy", label: "Academy", href: "/academy", icone: GraduationCap };
const CONFIGURACOES: ItemNav = { modulo: "configuracoes", label: "Configurações", href: "/configuracoes", icone: Faders };

/**
 * Portal do cliente (Dono / Gestor / Vendedor) — navegacao AGRUPADA por seção
 * (a sidebar filtra cada grupo por `modulosVisiveis` e esconde grupo vazio).
 */
export const GRUPOS_PORTAL: readonly GrupoNav[] = [
  { itens: [PAINEL] },
  { label: "Atendimento", itens: [CONVERSAS, FUNIL, COBRANCAS] },
  { label: "Marketing", itens: [ANUNCIOS, CRIATIVOS] },
  { label: "Gestão", itens: [VENDAS, FINANCEIRO, EQUIPE, AGENDA, PROCESSOS, ACADEMY] },
];

/** Itens fixos no rodapé da sidebar do portal. */
export const RODAPE_PORTAL: readonly ItemNav[] = [CONFIGURACOES];

// --- Central Orbital (Equipe Orbital) ---
const CENTRAL_VISAO: ItemNav = { modulo: "central-visao-geral", label: "Visão geral", href: "/central", icone: SquaresFour };
const CENTRAL_FUNIL: ItemNav = { modulo: "central-funil", label: "Funil da agência", href: "/central/funil", icone: Funnel };
const CENTRAL_CONTAS: ItemNav = { modulo: "central-contas", label: "Contas de clientes", href: "/central/contas", icone: UsersThree };
const CENTRAL_CRIATIVOS: ItemNav = { modulo: "central-criativos", label: "Criativos", href: "/central/criativos", icone: Image };
const CENTRAL_PLANOS: ItemNav = { modulo: "central-planos", label: "Planos", href: "/central/planos", icone: Stack };
const CENTRAL_FATURAMENTO: ItemNav = { modulo: "central-faturamento", label: "Faturamento", href: "/central/faturamento", icone: CurrencyDollar };
const CENTRAL_DEMANDAS: ItemNav = { modulo: "central-demandas", label: "Demandas", href: "/central/demandas", icone: ListBullets };
const CENTRAL_HUB: ItemNav = { modulo: "central-hub", label: "Gestão do HUB", href: "/central/hub", icone: Faders };

export const GRUPOS_CENTRAL: readonly GrupoNav[] = [
  { itens: [CENTRAL_VISAO] },
  { label: "Clientes", itens: [CENTRAL_CONTAS, CENTRAL_FUNIL, CENTRAL_DEMANDAS] },
  { label: "Entrega", itens: [CENTRAL_CRIATIVOS] },
  { label: "Negócio", itens: [CENTRAL_PLANOS, CENTRAL_FATURAMENTO] },
];

export const RODAPE_CENTRAL: readonly ItemNav[] = [CENTRAL_HUB];

/** Listas PLANAS (todos os itens) — usadas pela coerência de rota do Shell. */
export const NAV_PORTAL: readonly ItemNav[] = [
  ...GRUPOS_PORTAL.flatMap((g) => g.itens),
  ...RODAPE_PORTAL,
];
export const NAV_CENTRAL: readonly ItemNav[] = [
  ...GRUPOS_CENTRAL.flatMap((g) => g.itens),
  ...RODAPE_CENTRAL,
];
