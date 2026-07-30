#!/usr/bin/env node
// @ts-check
/**
 * Seed de Orbital Academy · progresso por trilha — os MESMOS valores iniciais do
 * catálogo coerente (src/lib/mocks/academy.ts). COERÊNCIA: whatsapp 60% = o
 * TRILHA_EM_ANDAMENTO do Painel do Vendedor. `trilha` = chave estável do catálogo.
 * "processos" já concluída carrega a data do certificado (carimbada). Idempotente:
 * uuids fixos + ON CONFLICT DO NOTHING.
 *
 * Uso: DATABASE_URL=... node scripts/seed-academy.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, trilha, progresso, concluida_em]
const PROGRESSO = [
  ["ac000000-0000-0000-0000-0000000000a1", "whatsapp", 60, null],
  ["ac000000-0000-0000-0000-0000000000a2", "meta-ads", 25, null],
  ["ac000000-0000-0000-0000-0000000000a3", "processos", 100, "4 de julho de 2026"],
  ["ac000000-0000-0000-0000-0000000000a4", "fotografia", 0, null],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const [uid, trilha, progresso, concluidaEm] of PROGRESSO) {
  await client.query(
    `INSERT INTO contas_trilhas_progresso (id, conta_id, trilha, progresso, concluida_em, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, trilha, progresso, concluidaEm, SISTEMA],
  );
}

const c = await client.query(
  "SELECT count(*) c, count(*) FILTER (WHERE progresso >= 100) done FROM contas_trilhas_progresso WHERE conta_id = $1 AND is_deleted = false",
  [contaId],
);
console.log(`OK — trilhas com progresso: ${c.rows[0].c} (concluídas: ${c.rows[0].done})`);
await client.end();
