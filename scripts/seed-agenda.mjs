#!/usr/bin/env node
// @ts-check
/**
 * Seed da Agenda — insere os compromissos de exemplo (conta merlos) no Postgres,
 * os MESMOS do mock coerente (src/lib/mocks/agenda.ts), semana 13–19/07/2026.
 * Idempotente: uuids fixos + ON CONFLICT DO NOTHING.
 *
 * Uso: DATABASE_URL=... node scripts/seed-agenda.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

/** @type {{uid:string,titulo:string,inicia:string,dur:number,tipo:string,pessoa:string,lembrete:string}[]} */
const COMPROMISSOS = [
  { uid: "bbbbbbbb-0000-0000-0000-000000000001", titulo: "Ligação · Roberto Silva (proposta atacado)", inicia: "2026-07-13 10:00:00", dur: 30, tipo: "follow", pessoa: "Maria", lembrete: "1 hora antes · WhatsApp" },
  { uid: "bbbbbbbb-0000-0000-0000-000000000002", titulo: "Follow-up · Juliana Rocha", inicia: "2026-07-13 15:30:00", dur: 30, tipo: "follow", pessoa: "Maria", lembrete: "15 min antes · Sistema" },
  { uid: "bbbbbbbb-0000-0000-0000-000000000003", titulo: "Reunião de equipe · resultados da semana", inicia: "2026-07-13 17:00:00", dur: 60, tipo: "reuniao", pessoa: "Todos", lembrete: "1 hora antes · WhatsApp" },
  { uid: "bbbbbbbb-0000-0000-0000-000000000004", titulo: "Reunião mensal com a Orbital", inicia: "2026-07-14 11:00:00", dur: 60, tipo: "reuniao", pessoa: "João", lembrete: "1 dia antes · WhatsApp" },
  { uid: "bbbbbbbb-0000-0000-0000-000000000005", titulo: "Prazo · aprovar criativos Coleção Inverno", inicia: "2026-07-15 09:00:00", dur: 60, tipo: "entrega", pessoa: "João", lembrete: "1 dia antes · WhatsApp" },
  { uid: "bbbbbbbb-0000-0000-0000-000000000006", titulo: "Gravação de conteúdo · loja", inicia: "2026-07-16 14:00:00", dur: 120, tipo: "reuniao", pessoa: "Todos", lembrete: "1 hora antes · WhatsApp" },
  { uid: "bbbbbbbb-0000-0000-0000-000000000007", titulo: "Follow-up · Grupo Revenda SP", inicia: "2026-07-17 10:30:00", dur: 30, tipo: "follow", pessoa: "Maria", lembrete: "1 hora antes · WhatsApp" },
  { uid: "bbbbbbbb-0000-0000-0000-000000000008", titulo: "Pessoal · dentista", inicia: "2026-07-17 18:00:00", dur: 60, tipo: "pessoal", pessoa: "Ana", lembrete: "1 hora antes · Sistema" },
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const c of COMPROMISSOS) {
  await client.query(
    `INSERT INTO contas_agenda (id, conta_id, titulo, inicia_em, duracao_min, tipo, pessoa, lembrete, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
    [c.uid, contaId, c.titulo, c.inicia, c.dur, c.tipo, c.pessoa, c.lembrete, SISTEMA],
  );
}

const cnt = await client.query("SELECT count(*) c FROM contas_agenda WHERE is_deleted = false");
console.log(`OK — compromissos na agenda: ${cnt.rows[0].c}`);
await client.end();
