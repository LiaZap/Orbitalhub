#!/usr/bin/env node
// @ts-check
/**
 * Seed de Central Orbital · catálogo de planos (central_planos). Os MESMOS 3 do
 * mock (src/lib/mocks/central.ts PLANOS). `modulos` como JSON de string[].
 * Idempotente. Uso: DATABASE_URL=... node scripts/seed-central-planos.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";
const COMPLETA = ["Painel","Conversas","Funil","Cobranças","Anúncios","Vendas","Financeiro","Equipe","Agenda","Criativos","Processos","Academy"];
const ENTERPRISE = [...COMPLETA, "White-label dedicado"];

// [id, chave, nome, preco, modulos]
const PLANOS = [
  ["cf000000-0000-0000-0000-0000000000f1", "p1", "Essencial", 890, ["Painel","Conversas","Funil","Agenda","Criativos","Academy"]],
  ["cf000000-0000-0000-0000-0000000000f2", "p2", "Órbita Completa", 1490, COMPLETA],
  ["cf000000-0000-0000-0000-0000000000f3", "p3", "Enterprise", 2900, ENTERPRISE],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
for (const [uid, chave, nome, preco, modulos] of PLANOS) {
  await client.query(
    `INSERT INTO central_planos (id, chave, nome, preco, modulos, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`,
    [uid, chave, nome, preco, JSON.stringify(modulos), SISTEMA],
  );
}
const c = await client.query("SELECT count(*) c FROM central_planos WHERE is_deleted = false");
console.log(`OK — planos: ${c.rows[0].c}`);
await client.end();
