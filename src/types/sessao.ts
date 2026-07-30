import type { Papel } from "@/lib/auth/permissoes";
import type { Nicho } from "@/lib/nichos/presets";

/** Tenant. TODA query de dado de cliente filtra por `conta.id`. */
export interface Conta {
  id: string;
  /** Marca do CLIENTE (white-label) — domina o portal. */
  nome: string;
  /** Monograma exibido dentro do anel orbital da sidebar. */
  monograma: string;
  /** Subtitulo da sidebar (ex.: "Varejo · Moda"). */
  segmento: string;
  /** Preset que renomeia funil, etapas e modulo de cobranca. */
  nicho: Nicho;
}

export interface Usuario {
  id: string;
  nome: string;
  iniciais: string;
  papel: Papel;
  /** Como o papel aparece no chip da topbar (ex.: "Dono · Merlos Store"). */
  cargo: string;
}

export interface Sessao {
  usuario: Usuario;
  conta: Conta;
  /** Atalho do tenant — mesma coisa que `conta.id`. */
  contaId: string;
  papel: Papel;
}
