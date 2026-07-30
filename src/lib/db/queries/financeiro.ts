import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasEmpresas, contasEmpresasBancos } from "@/lib/db/schema/financeiro";
import { contasLancamentos } from "@/lib/db/schema/financeiro-contas";
import type {
  CategoriaLancamento,
  Conta,
  ContaBancaria,
  Empresa,
  Regime,
  TipoLancamento,
} from "@/lib/mocks/financeiro";

/**
 * Empresas/lojas do tenant + suas contas bancárias (aninhadas). Multi-tenant +
 * soft-delete. Ordem de cadastro (created_at asc) para bater com o protótipo.
 */
export async function listarEmpresas(contaId: string): Promise<Empresa[]> {
  const [empresas, bancos] = await Promise.all([
    db
      .select()
      .from(contasEmpresas)
      .where(and(eq(contasEmpresas.conta_id, contaId), eq(contasEmpresas.is_deleted, false)))
      .orderBy(asc(contasEmpresas.created_at)),
    db
      .select()
      .from(contasEmpresasBancos)
      .where(and(eq(contasEmpresasBancos.conta_id, contaId), eq(contasEmpresasBancos.is_deleted, false)))
      .orderBy(asc(contasEmpresasBancos.created_at)),
  ]);

  const bancosPorEmpresa = new Map<string, ContaBancaria[]>();
  for (const b of bancos) {
    const lista = bancosPorEmpresa.get(b.empresa_id) ?? [];
    lista.push({ banco: b.banco, detalhe: b.detalhe, saldo: b.saldo_centavos / 100 });
    bancosPorEmpresa.set(b.empresa_id, lista);
  }

  return empresas.map((e) => ({
    id: e.id,
    // Chave da loja para os mapas de relatório: l1/l2 nas semeadas; nas novas
    // (chave nula) cai no id → sem dado de agregado (correto: loja recém-criada).
    chave: e.chave ?? e.id,
    nome: e.nome,
    apelido: e.apelido,
    tipo: e.tipo,
    razao: e.razao,
    cnpj: e.cnpj,
    ie: e.ie,
    regime: e.regime as Regime,
    cor: e.cor,
    bancos: bancosPorEmpresa.get(e.id) ?? [],
  }));
}

/**
 * Contas a pagar/receber do tenant + o mapa de pagos (checkbox). Ordem de
 * cadastro (created_at asc). `loja` é a chave que casa com o filtro multi-loja.
 */
export async function listarContas(
  contaId: string,
): Promise<{ contas: Conta[]; pagas: Record<string, boolean> }> {
  const linhas = await db
    .select()
    .from(contasLancamentos)
    .where(and(eq(contasLancamentos.conta_id, contaId), eq(contasLancamentos.is_deleted, false)))
    .orderBy(asc(contasLancamentos.created_at));

  const pagas: Record<string, boolean> = {};
  const contas = linhas.map((l) => {
    if (l.pago) pagas[l.id] = true;
    return {
      id: l.id,
      descricao: l.descricao,
      categoria: l.categoria as CategoriaLancamento,
      tipo: l.tipo as TipoLancamento,
      valor: l.valor_centavos / 100,
      vencimento: l.vencimento,
      lembrete: l.lembrete,
      atrasado: l.atrasado,
      loja: l.loja,
    };
  });
  return { contas, pagas };
}
