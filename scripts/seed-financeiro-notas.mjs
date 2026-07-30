#!/usr/bin/env node
// @ts-check
/**
 * Seed de Financeiro · Notas fiscais — as MESMAS 5 do mock coerente
 * (src/lib/mocks/financeiro-notas.ts). Valores em CENTAVOS.
 * Ordem de inserção = cronológica (2.180 mais antiga → 2.184 mais nova); a query
 * ordena desc(created_at), então 2.184 aparece no topo (igual ao protótipo).
 * Idempotente: uuids fixos + ON CONFLICT DO NOTHING.
 *
 * Uso: DATABASE_URL=... node scripts/seed-financeiro-notas.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, numero, pedido, cliente, canal, cents, status] — do mais antigo ao mais novo
const NOTAS = [
  ["f0220000-0000-0000-0000-000000002180", "NF 2.180", "#4316", "Aline Castro", "Mercado Livre", 12900, "Cancelada"],
  ["f0220000-0000-0000-0000-000000002181", "NF 2.181", "#4318", "Renata Dias", "Shopee", 7490, "Emitida"],
  ["f0220000-0000-0000-0000-000000002182", "NF 2.182", "#4319", "Bruna Ferraz", "TikTok Shop", 9650, "Emitida"],
  ["f0220000-0000-0000-0000-000000002183", "NF 2.183", "#4320", "Tatiane Souza", "Nuvem Shop", 18990, "Aguardando"],
  ["f0220000-0000-0000-0000-000000002184", "NF 2.184", "#4321", "Camila Ribeiro", "Mercado Livre", 21980, "Aguardando"],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const [uid, numero, pedido, cliente, canal, cents, status] of NOTAS) {
  await client.query(
    `INSERT INTO contas_notas (id, conta_id, numero, pedido, cliente, canal, valor_centavos, status, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, numero, pedido, cliente, canal, cents, status, SISTEMA],
  );
}

const c = await client.query(
  "SELECT count(*) c, count(*) FILTER (WHERE status='Aguardando') a FROM contas_notas WHERE is_deleted = false",
);
console.log(`OK — notas: ${c.rows[0].c} (aguardando: ${c.rows[0].a})`);
await client.end();
