/**
 * FONTE UNICA da matriz de permissoes (docs/rbac.md).
 * Sidebar, telas e server actions consomem daqui — SOLID-S.
 *
 * Regra nao negociavel: modulos sao OCULTOS por papel, nunca desabilitados.
 * Esconder na UI NAO e seguranca — toda server action revalida com temPermissao().
 */

export type Papel = "dono" | "gestor" | "vendedor" | "orbital";

/** Modulos do portal do cliente. */
export type Modulo =
  | "painel"
  | "conversas"
  | "funil"
  | "cobrancas"
  | "anuncios"
  | "vendas"
  | "financeiro"
  | "equipe"
  | "agenda"
  | "criativos"
  | "processos"
  | "academy"
  | "configuracoes";

/** Modulos do app admin da agencia (Central Orbital). */
export type ModuloCentral =
  | "central-visao-geral"
  | "central-funil"
  | "central-contas"
  | "central-criativos"
  | "central-planos"
  | "central-faturamento"
  | "central-demandas"
  | "central-hub";

export type Acao = "ver" | "criar" | "editar" | "excluir" | "aprovar";

export type Permissao = `${Modulo | ModuloCentral}:${Acao}`;

const CRUD: readonly Acao[] = ["ver", "criar", "editar", "excluir"];

type MatrizPapel = Partial<Record<Modulo | ModuloCentral, readonly Acao[]>>;

/**
 * Matriz de acesso (docs/rbac.md).
 * Modulo ausente = INVISIVEL para o papel (nao aparece na sidebar, action bloqueia).
 */
export const MATRIZ: Record<Papel, MatrizPapel> = {
  // Dono: tudo. Unico que APROVA criativos.
  dono: {
    painel: ["ver"],
    conversas: CRUD,
    funil: CRUD,
    cobrancas: CRUD,
    anuncios: CRUD,
    vendas: CRUD,
    financeiro: CRUD,
    equipe: CRUD,
    agenda: CRUD,
    criativos: [...CRUD, "aprovar"],
    processos: CRUD,
    academy: ["ver"],
    configuracoes: CRUD,
  },

  // Gestor: sem Vendas, Financeiro, Cobrancas, Anuncios, Configuracoes.
  // Ve Criativos mas NAO aprova. Painel sem Faturamento.
  gestor: {
    painel: ["ver"],
    conversas: CRUD,
    funil: CRUD,
    // docs/rbac.md: Equipe & Desempenho = "total" para o Gestor.
    equipe: CRUD,
    agenda: CRUD,
    criativos: ["ver", "criar", "editar"],
    processos: CRUD,
    academy: ["ver"],
  },

  // Vendedor: painel pessoal, so as proprias conversas + nao atribuidas,
  // so a propria agenda, Academy.
  vendedor: {
    painel: ["ver"],
    conversas: ["ver", "criar", "editar"],
    agenda: CRUD,
    academy: ["ver"],
  },

  // Equipe Orbital: nao usa o portal do cliente — usa a Central Orbital.
  orbital: {
    "central-visao-geral": ["ver"],
    "central-funil": CRUD,
    "central-contas": CRUD,
    "central-criativos": [...CRUD, "aprovar"],
    "central-planos": CRUD,
    "central-faturamento": CRUD,
    "central-demandas": CRUD,
    "central-hub": CRUD,
  },
};

/** Sessao minima exigida para checar permissao (auth + tenant). */
export interface SessaoPermissao {
  papel: Papel;
  contaId: string;
}

/** `temPermissao(sessao, "criativos:aprovar")` — usar em TODA server action. */
export function temPermissao(
  sessao: SessaoPermissao | null,
  permissao: Permissao,
): boolean {
  if (!sessao) return false;
  const [modulo, acao] = permissao.split(":") as [Modulo | ModuloCentral, Acao];
  // Papel desconhecido (sessao adulterada/corrompida) NEGA — nunca lanca.
  const matriz = MATRIZ[sessao.papel] as MatrizPapel | undefined;
  return matriz?.[modulo]?.includes(acao) ?? false;
}

/** Modulos que o papel PODE VER — a sidebar renderiza exatamente esta lista. */
export function modulosVisiveis(papel: Papel): readonly (Modulo | ModuloCentral)[] {
  const matriz = (MATRIZ[papel] ?? {}) as MatrizPapel;
  return Object.entries(matriz)
    .filter(([, acoes]) => acoes.includes("ver"))
    .map(([modulo]) => modulo as Modulo | ModuloCentral);
}

/**
 * Seletor de conta na topbar: SO o Dono (docs/rbac.md, linha "Seletor de conta").
 * A Equipe Orbital troca de conta pela tela "Contas de clientes" da Central.
 */
export function podeTrocarDeConta(papel: Papel): boolean {
  return papel === "dono";
}

/** Equipe Orbital roda no app admin, com sidebar propria. */
export function usaCentralOrbital(papel: Papel): boolean {
  return papel === "orbital";
}
