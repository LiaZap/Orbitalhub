import "server-only";

import { and, asc, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasPedidos, contasProdutos } from "@/lib/db/schema/vendas";
import type { Canal, Pedido, Produto, StatusPedido, StatusSync } from "@/lib/mocks/vendas";

/**
 * Pedidos do tenant (multi-tenant + soft-delete). Mais RECENTE primeiro
 * (`created_at DESC`) — correto para ingestão real cronológica; o seed insere em
 * ordem cronológica (o mais antigo primeiro) para o topo bater com o protótipo.
 */
export async function listarPedidos(contaId: string): Promise<Pedido[]> {
  const linhas = await db
    .select()
    .from(contasPedidos)
    .where(and(eq(contasPedidos.conta_id, contaId), eq(contasPedidos.is_deleted, false)))
    .orderBy(desc(contasPedidos.created_at));

  return linhas.map((l) => ({
    numero: l.numero,
    canal: l.canal as Canal,
    cliente: l.cliente,
    valor: l.valor_centavos / 100,
    status: l.status as StatusPedido,
    data: l.data_rotulo,
  }));
}

/** Produtos do tenant (catálogo multi-marketplace + status de sync com o Bling). */
export async function listarProdutos(contaId: string): Promise<Produto[]> {
  const linhas = await db
    .select()
    .from(contasProdutos)
    .where(and(eq(contasProdutos.conta_id, contaId), eq(contasProdutos.is_deleted, false)))
    .orderBy(asc(contasProdutos.created_at));

  return linhas.map((l) => ({
    sku: l.sku,
    nome: l.nome,
    canais: l.canais,
    estoque: l.estoque,
    estoqueBaixo: l.estoque_baixo,
    preco: l.preco_centavos / 100,
    sync: l.sync as StatusSync,
    tinta: l.tinta as Produto["tinta"],
  }));
}
