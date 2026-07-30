import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasFolha } from "@/lib/db/schema/financeiro-folha";
import { listarVendedores } from "@/lib/db/queries/equipe";
import type { Funcionario } from "@/lib/mocks/financeiro";

/**
 * Contrato de folha do tenant (salário base + loja + display por pessoa).
 * Multi-tenant + soft-delete, ordem de cadastro (created_at asc).
 *
 * COERÊNCIA SAGRADA: vendas/meta NÃO vêm daqui — são lidas da Equipe (fonte
 * única, tabela contas_vendedores) pelo `vendedor_id`=chave do vendedor. Sem
 * vendedor_id (gestora) → vendas/meta = 0.
 */
export async function listarFuncionarios(contaId: string): Promise<Funcionario[]> {
  const [linhas, vendedores] = await Promise.all([
    db
      .select()
      .from(contasFolha)
      .where(and(eq(contasFolha.conta_id, contaId), eq(contasFolha.is_deleted, false)))
      .orderBy(asc(contasFolha.created_at)),
    listarVendedores(contaId),
  ]);

  const porVendedor = new Map(vendedores.map((v) => [String(v.id), v]));

  return linhas.map((f) => {
    const vend = f.vendedor_id ? porVendedor.get(f.vendedor_id) : undefined;
    return {
      nome: f.nome,
      iniciais: f.iniciais,
      cargo: f.cargo,
      cor: f.cor,
      salarioBase: f.salario_base_centavos / 100,
      vendas: vend?.vendas ?? 0,
      meta: vend?.meta ?? 0,
      loja: f.loja,
    };
  });
}
