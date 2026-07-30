/**
 * Dados de exemplo tipados. Os NUMEROS SAO COERENTES ENTRE TELAS
 * (docs/regras-negocio.md) — nunca inventar numeros soltos.
 */
import type { Papel } from "@/lib/auth/permissoes";
import type { Conta, Sessao, Usuario } from "@/types/sessao";

/** Conta de demonstracao do handoff. */
export const CONTA_DEMO: Conta = {
  id: "conta-merlos",
  nome: "Merlos Store",
  monograma: "MS",
  segmento: "Varejo · Moda",
  nicho: "varejo",
};

/** Conta da propria agencia (Central Orbital). */
export const CONTA_ORBITAL: Conta = {
  id: "conta-orbital",
  nome: "Orbital HQ",
  monograma: "OH",
  segmento: "Gestão da agência",
  nicho: "servicos",
};

/* ==========================================================================
   MARCA POR TENANT (white-label do LOGIN)
   Cada cliente tem seu login personalizado: logo, nome e tagline sao DADO do
   tenant, nunca fixos. As CORES sao sempre as do Orbital (tokens, dois temas).
   Em producao o tenant vem do DOMINIO do cliente; aqui, do slug `?conta=`.
   ========================================================================== */

export interface MarcaTenant {
  slug: string;
  nome: string;
  monograma: string;
  segmento: string;
  /** Chamada principal do painel de marca (o cliente edita no White-label). */
  tagline: string;
  /** Frase de apoio abaixo da tagline. */
  subtitulo: string;
  /** Logo enviado pelo cliente. Sem ele, cai no anel orbital + monograma. */
  logoUrl?: string;
}

/**
 * Marcas cadastradas. Duas ja bastam para provar que o login NAO e fixo:
 * trocar `?conta=novosaber` renomeia logo, tagline e segmento inteiros.
 */
export const MARCAS: Readonly<Record<string, MarcaTenant>> = {
  merlos: {
    slug: "merlos",
    nome: "Merlos Store",
    monograma: "MS",
    segmento: "Varejo · Moda",
    tagline: "Sua loja de moda, toda em uma só órbita.",
    subtitulo: "Atendimento, vendas e equipe — o centro de controle da Merlos Store.",
  },
  novosaber: {
    slug: "novosaber",
    nome: "Escola Novo Saber",
    monograma: "NS",
    segmento: "Escola · Educação",
    tagline: "Matrículas e famílias, tudo em um só lugar.",
    subtitulo: "Do primeiro contato à rematrícula — a Novo Saber no controle.",
  },
};

/** Marca da conta demo (Merlos). Fallback quando o slug nao existe. */
export const MARCA_PADRAO = MARCAS.merlos!;

/**
 * Marca da PLATAFORMA (Orbital Hub). O login e UNICO e institucional: todos os
 * clientes entram pelo mesmo portal Orbital Hub e a identidade do cliente (logo,
 * nome) aparece DEPOIS do login, no shell do portal (sidebar/topbar).
 */
export const MARCA_ORBITAL: MarcaTenant = {
  slug: "orbital",
  nome: "Orbital Hub",
  monograma: "O",
  segmento: "Plataforma de gestão",
  tagline: "Toda a sua operação, em uma só órbita.",
  subtitulo: "Atendimento, vendas, equipe e financeiro — o centro de controle do seu negócio.",
};

/** Resolve a marca do login pelo slug do tenant (default: Merlos). */
export function marcaDoTenant(slug?: string): MarcaTenant {
  const chave = slug?.trim().toLowerCase() ?? "";
  return MARCAS[chave] ?? MARCA_PADRAO;
}

/** As 4 personas de referencia (docs/rbac.md). */
export const USUARIOS: Record<Papel, Usuario> = {
  dono: {
    id: "usr-joao",
    nome: "João",
    iniciais: "JM",
    papel: "dono",
    cargo: "Dono · Merlos Store",
  },
  gestor: {
    id: "usr-paula",
    nome: "Paula",
    iniciais: "PM",
    papel: "gestor",
    cargo: "Gestora · Merlos Store",
  },
  vendedor: {
    id: "usr-maria",
    nome: "Maria",
    iniciais: "MS",
    papel: "vendedor",
    cargo: "Vendedora",
  },
  orbital: {
    id: "usr-lucas",
    nome: "Lucas",
    iniciais: "LT",
    papel: "orbital",
    cargo: "Orbital · Admin",
  },
};

/**
 * Criativos aguardando aprovacao = 3.
 * Coerencia: badge da sidebar = pendencia do Painel = coluna do kanban.
 */
export const CRIATIVOS_AGUARDANDO = 3;

/** Monta a sessao de uma persona. Equipe Orbital opera sobre a conta da agencia. */
export function sessaoDaPersona(papel: Papel): Sessao {
  const usuario = USUARIOS[papel];
  const conta = papel === "orbital" ? CONTA_ORBITAL : CONTA_DEMO;
  return { usuario, conta, contaId: conta.id, papel };
}
