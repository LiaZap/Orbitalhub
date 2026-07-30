#!/usr/bin/env node
// @ts-check
/**
 * Seed de Equipe & Desempenho — os MESMOS 3 vendedores do mock coerente
 * (src/lib/mocks/equipe.ts VENDEDORES). FONTE ÚNICA das vendas atribuídas que a
 * Folha do Financeiro consome (16.480 + 12.230 + 10.230 = 38.940).
 * Vendas/meta em CENTAVOS; tendência como CSV. `chave` = id estável (casa com
 * contas_folha.vendedor_id). Ordem de inserção = created_at asc (maria/joao/ana).
 * Idempotente: uuids fixos + ON CONFLICT DO NOTHING.
 *
 * Uso: DATABASE_URL=... node scripts/seed-equipe.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, chave, nome, iniciais, cor, funcao, desde, conversas, 1aResp_seg, conversoes, vendas_cents, meta_cents, tendencia]
const VENDEDORES = [
  ["e0000000-0000-0000-0000-000000000a01", "maria", "Maria Santos", "MS", "var(--primario)", "Vendedora", "mar/2025", 74, 160, 21, 1648000, 2000000, "3,5,4,6,7,6,8"],
  ["e0000000-0000-0000-0000-000000000b02", "joao", "João Pereira", "JP", "var(--ciano)", "Vendedor", "mar/2025", 58, 245, 15, 1223000, 1800000, "4,4,5,4,6,5,6"],
  ["e0000000-0000-0000-0000-000000000c03", "ana", "Ana Lima", "AL", "var(--sucesso)", "Vendedora", "mar/2025", 54, 390, 12, 1023000, 1800000, "5,4,4,3,4,5,4"],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const [uid, chave, nome, iniciais, cor, funcao, desde, conv, resp, cx, vendas, meta, tend] of VENDEDORES) {
  await client.query(
    `INSERT INTO contas_vendedores
       (id, conta_id, chave, nome, iniciais, cor, funcao, desde, conversas, primeira_resposta_seg, conversoes, vendas_centavos, meta_centavos, tendencia, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, chave, nome, iniciais, cor, funcao, desde, conv, resp, cx, vendas, meta, tend, SISTEMA],
  );
}

const c = await client.query(
  "SELECT count(*) c, sum(vendas_centavos)/100 v FROM contas_vendedores WHERE conta_id = $1 AND is_deleted = false",
  [contaId],
);
console.log(`OK — vendedores: ${c.rows[0].c} · vendas atribuídas: R$ ${c.rows[0].v}`);
await client.end();
