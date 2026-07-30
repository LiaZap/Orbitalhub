/**
 * Financeiro · Folha & Comissoes.
 *
 * REGRA (docs/regras-negocio.md, secao 5): comissao = % CONFIGURAVEL (3/5/7)
 * x vendas atribuidas do vendedor. Trocar o percentual recalcula a folha, o DRE,
 * as saidas e o resultado do mes — por isso tudo aqui e funcao pura do percentual.
 *
 * COERENCIA SAGRADA: as vendas atribuidas (Maria 16.480 / Joao 12.230 /
 * Ana 10.230) NAO sao redigitadas aqui — a FONTE UNICA em runtime e a tabela
 * `contas_vendedores` (DB), lida por `listarVendedores(contaId)`; a query
 * `listarFuncionarios` casa o contrato da folha com o vendedor pela `chave`.
 * Mudou a venda de um vendedor no banco, a comissao dele muda aqui sozinha.
 * `EQUIPE_DA_FOLHA`/`CONTRATO` abaixo sao seed-mirror (sem consumidor vivo). O
 * salario base e a loja de cada pessoa moram na tabela `contas_folha`.
 */
import { VENDEDORES, type VendedorId } from "@/lib/mocks/equipe";
import { moeda, naLoja, type FiltroLoja } from "@/lib/mocks/financeiro-base";

export type PercentualComissao = 3 | 5 | 7;

export const PERCENTUAIS: readonly PercentualComissao[] = [3, 5, 7];
export const PERCENTUAL_PADRAO: PercentualComissao = 5;

/** Data de pagamento da folha do mes. */
export const PAGAMENTO_DA_FOLHA = "05/08";

export interface Funcionario {
  nome: string;
  iniciais: string;
  cargo: string;
  /** Token de cor do avatar. */
  cor: string;
  salarioBase: number;
  /** Vendas atribuidas no mes. 0 = nao recebe comissao. */
  vendas: number;
  /** Meta de vendas do mes. 0 = sem meta. */
  meta: number;
  loja: string;
}

/** Contrato de trabalho de cada vendedor — o que a tela Equipe nao sabe. */
const CONTRATO: Readonly<Record<VendedorId, { salarioBase: number; loja: string }>> = {
  maria: { salarioBase: 2_800, loja: "l2" },
  joao: { salarioBase: 2_500, loja: "l1" },
  ana: { salarioBase: 2_500, loja: "l2" },
};

/** A gestora nao vende: entra na folha so com salario (sem comissao, sem meta). */
const GESTORA: Funcionario = {
  nome: "Paula Merlos",
  iniciais: "PM",
  cargo: "Gestora",
  cor: "var(--atencao)",
  salarioBase: 3_900,
  vendas: 0,
  meta: 0,
  loja: "l1",
};

export const EQUIPE_DA_FOLHA: readonly Funcionario[] = [
  ...VENDEDORES.map<Funcionario>((v) => ({
    nome: v.nome,
    iniciais: v.iniciais,
    cargo: v.funcao,
    cor: v.cor,
    salarioBase: CONTRATO[v.id].salarioBase,
    vendas: v.vendas,
    meta: v.meta,
    loja: CONTRATO[v.id].loja,
  })),
  GESTORA,
];

/** Comissao = % x vendas atribuidas. Centavos preservados (16.480 a 3% = 494,40). */
export function comissaoDe(vendas: number, percentual: PercentualComissao): number {
  return Math.round(vendas * percentual) / 100;
}

export interface LinhaFolha {
  funcionario: Funcionario;
  comissao: number;
  total: number;
}

/**
 * Calcula as linhas sobre a LISTA RECEBIDA (a que veio do servidor, já filtrada
 * pelo tenant) — nunca sobre `EQUIPE_DA_FOLHA`, que é só o mock coerente/seed.
 */
export function linhasDaFolha(
  funcionarios: readonly Funcionario[],
  filtro: FiltroLoja,
  percentual: PercentualComissao,
): readonly LinhaFolha[] {
  return funcionarios.filter((f) => naLoja(f.loja, filtro)).map((funcionario) => {
    const comissao = comissaoDe(funcionario.vendas, percentual);
    return { funcionario, comissao, total: funcionario.salarioBase + comissao };
  });
}

export function totalDaFolha(linhas: readonly LinhaFolha[]): number {
  return linhas.reduce((soma, l) => soma + l.total, 0);
}

export function totalDeComissoes(linhas: readonly LinhaFolha[]): number {
  return linhas.reduce((soma, l) => soma + l.comissao, 0);
}

export function totalDeVendas(linhas: readonly LinhaFolha[]): number {
  return linhas.reduce((soma, l) => soma + l.funcionario.vendas, 0);
}

export interface KpiFolha {
  label: string;
  valor: string;
  sub: string;
}

export function kpisDaFolha(
  linhas: readonly LinhaFolha[],
  percentual: PercentualComissao,
  rotuloLoja: string,
): readonly KpiFolha[] {
  const pessoas = linhas.length;

  return [
    {
      label: "TOTAL DA FOLHA",
      valor: moeda(Math.round(totalDaFolha(linhas))),
      sub: `${pessoas} ${pessoas === 1 ? "funcionário" : "funcionários"} · ${rotuloLoja}`,
    },
    {
      label: "COMISSÕES DO MÊS",
      valor: moeda(Math.round(totalDeComissoes(linhas))),
      sub: `${percentual}% sobre ${moeda(totalDeVendas(linhas))} em vendas`,
    },
    {
      label: "PRÓXIMO PAGAMENTO",
      valor: PAGAMENTO_DA_FOLHA,
      sub: "lembrete 1 dia antes, por WhatsApp",
    },
  ];
}

export interface MetaDoMes {
  nome: string;
  iniciais: string;
  cor: string;
  /** 0–100. */
  percentual: number;
  rotulo: string;
}

export function metasDoMes(linhas: readonly LinhaFolha[]): readonly MetaDoMes[] {
  return linhas
    .filter((l) => l.funcionario.meta > 0)
    .map(({ funcionario }) => {
      const percentual = Math.min(
        100,
        Math.round((funcionario.vendas / funcionario.meta) * 100),
      );
      return {
        nome: funcionario.nome.split(" ")[0] ?? funcionario.nome,
        iniciais: funcionario.iniciais,
        cor: funcionario.cor,
        percentual,
        rotulo: `${percentual}% de ${moeda(funcionario.meta)}`,
      };
    });
}
