#!/usr/bin/env node
// @ts-check
/**
 * Seed de Anúncios · Campanhas — as MESMAS 4 do mock coerente
 * (src/lib/mocks/anuncios.ts LINHAS). Soma = R$ 12.450 investidos (=INVESTIMENTO_MES
 * do Painel) e 342 leads (=TOTAL_LEADS). Investimento em CENTAVOS; tendência CSV;
 * `chave` = id estável (cmp-01…). Idempotente: uuids fixos + ON CONFLICT DO NOTHING.
 *
 * Uso: DATABASE_URL=... node scripts/seed-anuncios.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, chave, nome, status, investimento_cents, leads, tendencia]
const CAMPANHAS = [
  ["ca000000-0000-0000-0000-0000000000c1", "cmp-01", "Coleção Inverno · Conversão", "Ativa", 548000, 148, "3,4,5,5,6,7,8"],
  ["ca000000-0000-0000-0000-0000000000c2", "cmp-02", "Remarketing Julho", "Ativa", 324000, 96, "4,5,4,6,6,7,7"],
  ["ca000000-0000-0000-0000-0000000000c3", "cmp-03", "Leads WhatsApp · Sempre-on", "Ativa", 261000, 78, "5,5,6,5,6,6,7"],
  ["ca000000-0000-0000-0000-0000000000c4", "cmp-04", "Liquidação Junho", "Pausada", 112000, 20, "6,5,4,3,2,1,1"],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const [uid, chave, nome, status, cents, leads, tend] of CAMPANHAS) {
  await client.query(
    `INSERT INTO contas_campanhas (id, conta_id, chave, nome, status, investimento_centavos, leads, tendencia, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, chave, nome, status, cents, leads, tend, SISTEMA],
  );
}

const c = await client.query(
  "SELECT count(*) c, sum(investimento_centavos)/100 inv, sum(leads) l FROM contas_campanhas WHERE conta_id = $1 AND is_deleted = false",
  [contaId],
);
console.log(`OK — campanhas: ${c.rows[0].c} · investido: R$ ${c.rows[0].inv} · leads: ${c.rows[0].l}`);
await client.end();
