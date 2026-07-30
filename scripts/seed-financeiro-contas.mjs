#!/usr/bin/env node
// @ts-check
/**
 * Seed de Financeiro · Contas a pagar/receber — as MESMAS do mock coerente
 * (src/lib/mocks/financeiro-contas.ts). b5 (Meta Ads · 12.450 = INVESTIMENTO_MES)
 * nasce PAGA. `loja` é a chave (l1/l2). Valores em centavos.
 * Idempotente: uuids fixos + ON CONFLICT DO NOTHING.
 *
 * Uso: DATABASE_URL=... node scripts/seed-financeiro-contas.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, descricao, categoria, tipo, cents, vencimento, lembrete, atrasado, loja, pago]
const CONTAS = [
  ["c1c1c1c1-0000-0000-0000-0000000000b1", "Fornecedor · tecidos Coleção Inverno", "Fornecedores", "pagar", 824000, "vence 15/07", "1 dia antes", false, "l2", false],
  ["c1c1c1c1-0000-0000-0000-0000000000b2", "Aluguel da loja · Pinheiros", "Fixas", "pagar", 450000, "vence 20/07", "1 dia antes", false, "l1", false],
  ["c1c1c1c1-0000-0000-0000-0000000000b3", "Energia elétrica", "Fixas", "pagar", 68000, "venceu 10/07", "1h antes", true, "l1", false],
  ["c1c1c1c1-0000-0000-0000-0000000000b4", "Grupo Revenda SP · pedido atacado", "Clientes", "receber", 315000, "previsto 16/07", "1 dia antes", false, "l2", false],
  ["c1c1c1c1-0000-0000-0000-0000000000b5", "Meta Ads · fatura de julho", "Marketing", "pagar", 1245000, "pago em 05/07", "—", false, "l2", true],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const [uid, desc, cat, tipo, cents, venc, lemb, atr, loja, pago] of CONTAS) {
  await client.query(
    `INSERT INTO contas_lancamentos (id, conta_id, descricao, categoria, tipo, valor_centavos, vencimento, lembrete, atrasado, loja, pago, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, desc, cat, tipo, cents, venc, lemb, atr, loja, pago, SISTEMA],
  );
}

const c = await client.query("SELECT count(*) c, count(*) FILTER (WHERE pago) p FROM contas_lancamentos WHERE is_deleted = false");
console.log(`OK — lançamentos: ${c.rows[0].c} (pagos: ${c.rows[0].p})`);
await client.end();
