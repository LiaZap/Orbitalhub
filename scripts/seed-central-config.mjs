#!/usr/bin/env node
// @ts-check
/**
 * Seed de Central Orbital · Config do HUB (central_config, single-row chave="hub").
 * Valores iniciais do mock (src/lib/mocks... hub-cliente). Idempotente.
 * Uso: DATABASE_URL=... node scripts/seed-central-config.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";
const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(
  `INSERT INTO central_config (id, chave, manutencao, novas_contas, beta, dominio_base, modified_by)
   VALUES ($1,'hub',false,true,false,'hub.agenciaorbital.app',$2) ON CONFLICT (chave) DO NOTHING`,
  ["cb000000-0000-0000-0000-000000000001", SISTEMA],
);
const c = await client.query("SELECT manutencao, novas_contas, beta, dominio_base FROM central_config WHERE chave='hub'");
console.log("OK — config hub:", JSON.stringify(c.rows[0]));
await client.end();
