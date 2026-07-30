/**
 * Financeiro · Contas a pagar e a receber.
 *
 * Regras (design_handoff, tela 8): checkbox "pago", lembrete de vencimento,
 * ATRASADO em vermelho e "+ Novo lancamento" com recorrencia.
 *
 * COERENCIA: a conta "b5" (Meta Ads · R$ 12.450) e a MESMA fatura do
 * INVESTIMENTO_MES do Painel — e ja nasce quitada.
 */
import { INVESTIMENTO_MES } from "@/lib/mocks/painel";
import { naLoja, type FiltroLoja } from "@/lib/mocks/financeiro-base";

export type TipoLancamento = "pagar" | "receber";

export type CategoriaLancamento =
  | "Fornecedores"
  | "Fixas"
  | "Marketing"
  | "Clientes"
  | "Outros";

export const CATEGORIAS: readonly CategoriaLancamento[] = [
  "Fornecedores",
  "Fixas",
  "Marketing",
  "Clientes",
  "Outros",
];

export const LEMBRETES: readonly string[] = ["1 dia antes", "1h antes", "Sem lembrete"];
export const LEMBRETE_PADRAO_CONTA = "1 dia antes";
export const SEM_LEMBRETE = "—";

export type FiltroConta = "Todas" | "A pagar" | "A receber";
export const FILTROS_CONTA: readonly FiltroConta[] = ["Todas", "A pagar", "A receber"];

export interface Conta {
  id: string;
  descricao: string;
  categoria: CategoriaLancamento;
  tipo: TipoLancamento;
  valor: number;
  /** Texto humano: "vence 15/07", "venceu 10/07", "pago em 05/07". */
  vencimento: string;
  /** Lembrete por WhatsApp, ou SEM_LEMBRETE. */
  lembrete: string;
  atrasado: boolean;
  loja: string;
}

export const CONTAS: readonly Conta[] = [
  {
    id: "b1",
    descricao: "Fornecedor · tecidos Coleção Inverno",
    categoria: "Fornecedores",
    tipo: "pagar",
    valor: 8_240,
    vencimento: "vence 15/07",
    lembrete: "1 dia antes",
    atrasado: false,
    loja: "l2",
  },
  {
    id: "b2",
    descricao: "Aluguel da loja · Pinheiros",
    categoria: "Fixas",
    tipo: "pagar",
    valor: 4_500,
    vencimento: "vence 20/07",
    lembrete: "1 dia antes",
    atrasado: false,
    loja: "l1",
  },
  {
    id: "b3",
    descricao: "Energia elétrica",
    categoria: "Fixas",
    tipo: "pagar",
    valor: 680,
    vencimento: "venceu 10/07",
    lembrete: "1h antes",
    atrasado: true,
    loja: "l1",
  },
  {
    id: "b4",
    descricao: "Grupo Revenda SP · pedido atacado",
    categoria: "Clientes",
    tipo: "receber",
    valor: 3_150,
    vencimento: "previsto 16/07",
    lembrete: "1 dia antes",
    atrasado: false,
    loja: "l2",
  },
  {
    id: "b5",
    descricao: "Meta Ads · fatura de julho",
    categoria: "Marketing",
    tipo: "pagar",
    valor: INVESTIMENTO_MES,
    vencimento: "pago em 05/07",
    lembrete: SEM_LEMBRETE,
    atrasado: false,
    loja: "l2",
  },
];

/** A fatura do Meta Ads ja esta quitada (o Painel a conta como investimento). */
export const PAGAS_INICIAIS: Readonly<Record<string, boolean>> = { b5: true };

export function contasVisiveis(
  contas: readonly Conta[],
  filtroLoja: FiltroLoja,
  filtro: FiltroConta,
): readonly Conta[] {
  return contas
    .filter((c) => naLoja(c.loja, filtroLoja))
    .filter((c) => {
      if (filtro === "Todas") return true;
      return filtro === "A pagar" ? c.tipo === "pagar" : c.tipo === "receber";
    });
}

export type StatusConta = "Pago" | "Recebido" | "Atrasado" | "Pendente";

export function statusDaConta(conta: Conta, paga: boolean): StatusConta {
  if (paga) return conta.tipo === "receber" ? "Recebido" : "Pago";
  return conta.atrasado ? "Atrasado" : "Pendente";
}

export const TOM_STATUS_CONTA: Record<
  StatusConta,
  "sucesso" | "atencao" | "erro"
> = {
  Pago: "sucesso",
  Recebido: "sucesso",
  Atrasado: "erro",
  Pendente: "atencao",
};

/** O que o formulario de "+ Novo lancamento" entrega. */
export interface NovoLancamento {
  descricao: string;
  categoria: CategoriaLancamento;
  tipo: TipoLancamento;
  loja: string;
  valor: number;
  /** dd/mm/aaaa. Vazio = sem vencimento. */
  vencimento: string;
  lembrete: string;
  /** Repete todo mes. */
  recorrente: boolean;
}

export function criarConta(dados: NovoLancamento): Conta {
  return {
    id: `bx-${Date.now()}`,
    descricao: dados.descricao.trim() + (dados.recorrente ? " (recorrente)" : ""),
    categoria: dados.categoria,
    tipo: dados.tipo,
    valor: dados.valor,
    vencimento: dados.vencimento.trim()
      ? `vence ${dados.vencimento.trim()}`
      : "sem vencimento",
    lembrete: dados.lembrete === "Sem lembrete" ? SEM_LEMBRETE : dados.lembrete,
    atrasado: false,
    loja: dados.loja,
  };
}
