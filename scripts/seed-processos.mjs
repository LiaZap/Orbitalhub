#!/usr/bin/env node
// @ts-check
/**
 * Seed da Central de Processos — as MESMAS 4 abas do mock coerente
 * (src/lib/mocks/processos.ts). COERÊNCIA: t1 = a pendência do Painel ("Enviar
 * fotos da coleção nova · amanhã"); t2 = "Aprovar 3 criativos" (CRIATIVOS_AGUARDANDO=3,
 * mesmo número do badge/kanban de Criativos). Tickets numerados por conta (#12,#11).
 * `chave` = id estável do protótipo. Idempotente: uuids fixos + ON CONFLICT DO NOTHING.
 *
 * Uso: DATABASE_URL=... node scripts/seed-processos.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, chave, nome, responsavel, prazo, progresso, status]
const PROJETOS = [
  ["d1000000-0000-0000-0000-000000000001", "pj1", "Landing page · Coleção Inverno", "Orbital · Bia", "25/07", 65, "Em andamento"],
  ["d1000000-0000-0000-0000-000000000002", "pj2", "Automação de WhatsApp", "Orbital · Lucas", "08/08", 40, "Em andamento"],
  ["d1000000-0000-0000-0000-000000000003", "pj3", "Identidade para embalagens", "Merlos · Paula", "18/07", 90, "Em revisão"],
];

// [id, chave, texto, responsavel, prazo, prioridade, concluida]
const TAREFAS = [
  ["d2000000-0000-0000-0000-000000000001", "t1", "Enviar fotos da coleção nova", "Cliente", "amanhã", "alta", false],
  ["d2000000-0000-0000-0000-000000000002", "t2", "Aprovar 3 criativos da Coleção Inverno", "Cliente", "15/07", "alta", false],
  ["d2000000-0000-0000-0000-000000000003", "t3", "Configurar pixel na Nuvem Shop", "Agência", "16/07", "media", false],
  ["d2000000-0000-0000-0000-000000000004", "t4", "Revisar copy do e-mail de boas-vindas", "Agência", "20/07", "baixa", true],
];

// [id, chave, nome, extensao, tamanho]
const ARQUIVOS = [
  ["d3000000-0000-0000-0000-000000000001", "a1", "Logo Merlos Store", "PNG", "1,2 MB"],
  ["d3000000-0000-0000-0000-000000000002", "a2", "Brandbook 2026", "PDF", "8,4 MB"],
  ["d3000000-0000-0000-0000-000000000003", "a3", "Contrato de serviço", "PDF", "940 KB"],
  ["d3000000-0000-0000-0000-000000000004", "a4", "Fotos produto · julho", "ZIP", "132 MB"],
];

// [id, numero, titulo, data, status]
const TICKETS = [
  ["d4000000-0000-0000-0000-000000000011", 11, "Alteração no site · banner da home", "aberta em 04/07", "Concluída"],
  ["d4000000-0000-0000-0000-000000000012", 12, "Novo criativo · Story Dia dos Pais", "aberta em 11/07", "Em análise"],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const [uid, chave, nome, responsavel, prazo, progresso, status] of PROJETOS) {
  await client.query(
    `INSERT INTO contas_projetos (id, conta_id, chave, nome, responsavel, prazo, progresso, status, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, chave, nome, responsavel, prazo, progresso, status, SISTEMA],
  );
}
for (const [uid, chave, texto, responsavel, prazo, prioridade, concluida] of TAREFAS) {
  await client.query(
    `INSERT INTO contas_tarefas (id, conta_id, chave, texto, responsavel, prazo, prioridade, concluida, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, chave, texto, responsavel, prazo, prioridade, concluida, SISTEMA],
  );
}
for (const [uid, chave, nome, extensao, tamanho] of ARQUIVOS) {
  await client.query(
    `INSERT INTO contas_arquivos (id, conta_id, chave, nome, extensao, tamanho, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, chave, nome, extensao, tamanho, SISTEMA],
  );
}
for (const [uid, numero, titulo, data, status] of TICKETS) {
  await client.query(
    `INSERT INTO contas_tickets (id, conta_id, numero, titulo, data, status, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, numero, titulo, data, status, SISTEMA],
  );
}

const c = await client.query(
  `SELECT
     (SELECT count(*) FROM contas_projetos WHERE conta_id=$1 AND is_deleted=false) pj,
     (SELECT count(*) FROM contas_tarefas  WHERE conta_id=$1 AND is_deleted=false) tf,
     (SELECT count(*) FROM contas_arquivos WHERE conta_id=$1 AND is_deleted=false) ar,
     (SELECT count(*) FROM contas_tickets  WHERE conta_id=$1 AND is_deleted=false) tk`,
  [contaId],
);
const r = c.rows[0];
console.log(`OK — projetos:${r.pj} tarefas:${r.tf} arquivos:${r.ar} tickets:${r.tk}`);
await client.end();
