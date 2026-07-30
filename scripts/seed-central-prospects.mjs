#!/usr/bin/env node
// @ts-check
/**
 * Seed de Central Orbital · funil da agência (central_prospects). Os MESMOS 6 do
 * mock (src/lib/mocks/central.ts PROSPECTS). Idempotente.
 * Uso: DATABASE_URL=... node scripts/seed-central-prospects.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, chave, nome, etapa, mrr_potencial, origem, responsavel, quando]
const PROSPECTS = [
  ["c9000000-0000-0000-0000-0000000000a1", "a1", "Ateliê Bella", 0, 890, "Indicação", "Lucas", "há 1 dia"],
  ["c9000000-0000-0000-0000-0000000000a2", "a2", "Pet Shop Amigo Fiel", 0, 890, "Instagram", "Bia", "há 2 dias"],
  ["c9000000-0000-0000-0000-0000000000a3", "a3", "Academia Corpo & Foco", 1, 1490, "Anúncio", "Lucas", "há 4 dias"],
  ["c9000000-0000-0000-0000-0000000000a4", "a4", "Imobiliária Horizonte", 2, 2900, "Indicação", "Lucas", "há 3 dias"],
  ["c9000000-0000-0000-0000-0000000000a5", "a5", "Restaurante Sabor & Arte", 2, 890, "WhatsApp", "Bia", "há 6 dias"],
  ["c9000000-0000-0000-0000-0000000000a6", "a6", "Clínica Bem Viver", 3, 1490, "Indicação", "Lucas", "ontem"],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
for (const [uid, chave, nome, etapa, mrr, origem, resp, quando] of PROSPECTS) {
  await client.query(
    `INSERT INTO central_prospects (id, chave, nome, etapa, mrr_potencial, origem, responsavel, quando, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
    [uid, chave, nome, etapa, mrr, origem, resp, quando, SISTEMA],
  );
}
const c = await client.query("SELECT count(*) c, sum(mrr_potencial) FILTER (WHERE etapa < 3) pot FROM central_prospects WHERE is_deleted = false");
console.log(`OK — prospects: ${c.rows[0].c} · MRR potencial (abertos): R$ ${c.rows[0].pot}`);
await client.end();
