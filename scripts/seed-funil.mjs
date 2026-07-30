#!/usr/bin/env node
// @ts-check
/**
 * Seed do Funil/CRM — insere as oportunidades de exemplo (conta merlos) no
 * Postgres, as MESMAS do mock coerente (src/lib/mocks/funil.ts, BASE).
 * `etapa` é índice (0..3); o nome vem do preset de nicho na UI.
 * Idempotente: uuids fixos + ON CONFLICT DO NOTHING.
 *
 * Uso: DATABASE_URL=... node scripts/seed-funil.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

/** @type {{uid:string,nome:string,etapa:number,valor:number,origem:string,resp:string,dias:number,iDet:number}[]} */
const OPORTUNIDADES = [
  { uid: "cccccccc-0000-0000-0000-000000000001", nome: "Carla Mendes", etapa: 0, valor: 480, origem: "Instagram", resp: "MS", dias: 1, iDet: 0 },
  { uid: "cccccccc-0000-0000-0000-000000000002", nome: "Grupo Revenda SP", etapa: 1, valor: 6800, origem: "WhatsApp", resp: "MS", dias: 3, iDet: 1 },
  { uid: "cccccccc-0000-0000-0000-000000000003", nome: "Roberto Silva", etapa: 1, valor: 268, origem: "WhatsApp", resp: "MS", dias: 2, iDet: 2 },
  { uid: "cccccccc-0000-0000-0000-000000000004", nome: "Juliana Rocha", etapa: 2, valor: 390, origem: "Anúncio", resp: "MS", dias: 1, iDet: 3 },
  { uid: "cccccccc-0000-0000-0000-000000000005", nome: "Condomínio Jardins", etapa: 2, valor: 2300, origem: "Indicação", resp: "JP", dias: 5, iDet: 4 },
  { uid: "cccccccc-0000-0000-0000-000000000006", nome: "Fernanda Costa", etapa: 3, valor: 189, origem: "Anúncio", resp: "AL", dias: 0, iDet: 5 },
  { uid: "cccccccc-0000-0000-0000-000000000007", nome: "Pedro Alves", etapa: 3, valor: 149, origem: "WhatsApp", resp: "JP", dias: 0, iDet: 6 },
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const o of OPORTUNIDADES) {
  await client.query(
    `INSERT INTO contas_funil (id, conta_id, nome, etapa, valor, origem, responsavel, dias_na_etapa, indice_detalhe, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
    [o.uid, contaId, o.nome, o.etapa, o.valor, o.origem, o.resp, o.dias, o.iDet, SISTEMA],
  );
}

const cnt = await client.query("SELECT count(*) c FROM contas_funil WHERE is_deleted = false");
console.log(`OK — oportunidades no funil: ${cnt.rows[0].c}`);
await client.end();
