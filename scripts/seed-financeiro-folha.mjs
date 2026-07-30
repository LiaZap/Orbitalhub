#!/usr/bin/env node
// @ts-check
/**
 * Seed de Financeiro · Folha & Comissões — o CONTRATO de trabalho (o que só o
 * Financeiro sabe): salário base + loja + display de cada pessoa. Espelha
 * EQUIPE_DA_FOLHA + CONTRATO de src/lib/mocks/financeiro-folha.ts.
 *
 * As VENDAS/META NÃO ficam aqui — vêm da Equipe pelo vendedor_id (fonte única).
 * Gestora entra sem vendedor_id (sem comissão). Salário em CENTAVOS.
 * Idempotente: uuids fixos + ON CONFLICT DO NOTHING. Ordem de inserção =
 * created_at asc = ordem da tela (Maria, João, Ana, Gestora).
 *
 * Uso: DATABASE_URL=... node scripts/seed-financeiro-folha.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, nome, iniciais, cargo, cor, salario_centavos, loja, vendedor_id]
const FOLHA = [
  ["f0111111-0000-0000-0000-0000000000a1", "Maria Santos", "MS", "Vendedora", "var(--primario)", 280000, "l2", "maria"],
  ["f0111111-0000-0000-0000-0000000000a2", "João Pereira", "JP", "Vendedor", "var(--ciano)", 250000, "l1", "joao"],
  ["f0111111-0000-0000-0000-0000000000a3", "Ana Lima", "AL", "Vendedora", "var(--sucesso)", 250000, "l2", "ana"],
  ["f0111111-0000-0000-0000-0000000000a4", "Paula Merlos", "PM", "Gestora", "var(--atencao)", 390000, "l1", null],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const [uid, nome, iniciais, cargo, cor, cents, loja, vendedorId] of FOLHA) {
  await client.query(
    `INSERT INTO contas_folha (id, conta_id, nome, iniciais, cargo, cor, salario_base_centavos, loja, vendedor_id, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, nome, iniciais, cargo, cor, cents, loja, vendedorId, SISTEMA],
  );
}

const c = await client.query("SELECT count(*) c FROM contas_folha WHERE is_deleted = false");
console.log(`OK — folha: ${c.rows[0].c} funcionários`);
await client.end();
