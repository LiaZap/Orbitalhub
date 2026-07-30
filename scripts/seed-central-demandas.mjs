#!/usr/bin/env node
// @ts-check
/**
 * Seed de Central Orbital · demandas dos clientes (central_demandas). As MESMAS 4
 * do mock (src/lib/mocks/central.ts DEMANDAS). Idempotente.
 * Uso: DATABASE_URL=... node scripts/seed-central-demandas.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, chave, conta, iniciais, cor, titulo, tipo, status, quando, responsavel]
const DEMANDAS = [
  ["d0000000-0000-0000-0000-0000000000d1", "t1", "Merlos Store", "MS", "var(--primario)", "Novo criativo · Story Dia dos Pais", "Criativo", "Aberta", "hoje, 09:20", null],
  ["d0000000-0000-0000-0000-0000000000d2", "t2", "Escola Novo Saber", "NS", "var(--sucesso)", "Atualizar landing de matrículas 2027", "Site", "Aberta", "ontem", null],
  ["d0000000-0000-0000-0000-0000000000d3", "t3", "Rota 66 Burger", "R6", "var(--erro)", "Reconectar o WhatsApp da conta", "Urgente", "Em atendimento", "há 2 dias", "Lucas"],
  ["d0000000-0000-0000-0000-0000000000d4", "t4", "Clínica Vitalle", "CV", "var(--ciano)", "Dúvida no relatório de anúncios", "Suporte", "Resolvida", "10/07", "Bia"],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
for (const [uid, chave, conta, ini, cor, titulo, tipo, status, quando, resp] of DEMANDAS) {
  await client.query(
    `INSERT INTO central_demandas (id, chave, conta, iniciais, cor, titulo, tipo, status, quando, responsavel, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING`,
    [uid, chave, conta, ini, cor, titulo, tipo, status, quando, resp, SISTEMA],
  );
}
const c = await client.query("SELECT count(*) c, count(*) FILTER (WHERE status='Aberta') a FROM central_demandas WHERE is_deleted = false");
console.log(`OK — demandas: ${c.rows[0].c} (abertas: ${c.rows[0].a})`);
await client.end();
