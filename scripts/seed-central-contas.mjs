#!/usr/bin/env node
// @ts-check
/**
 * Seed de Central Orbital · Contas de clientes (registro da AGÊNCIA, sem conta_id).
 * As MESMAS 5 do mock coerente (src/lib/mocks/central.ts CONTAS). Soma dos MRR =
 * R$ 5.650 (MRR_TOTAL). `chave` = id estável do protótipo (c1…). Idempotente.
 *
 * Uso: DATABASE_URL=... node scripts/seed-central-contas.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, chave, nome, iniciais, cor, segmento, plano, mrr, usuarios, desde, saude, saude_msg, pagamento, prox_cob, fatura, fatura_venc]
const CONTAS = [
  ["ce000000-0000-0000-0000-0000000000c1", "c1", "Merlos Store", "MS", "var(--primario)", "varejo", "Órbita Completa", 1490, 5, "mar/2025", "ok", null, "Em dia", "05/08", "Paga", "paga em 05/07"],
  ["ce000000-0000-0000-0000-0000000000c2", "c2", "Escola Novo Saber", "NS", "var(--sucesso)", "escola", "Órbita Completa", 1490, 8, "jan/2026", "ok", null, "Em dia", "01/08", "Paga", "paga em 01/07"],
  ["ce000000-0000-0000-0000-0000000000c3", "c3", "AutoPeças Silva", "AS", "var(--atencao)", "autopecas", "Essencial", 890, 4, "mai/2026", "ok", null, "Atrasado", "venceu 10/07", "Atrasada", "venceu 10/07"],
  ["ce000000-0000-0000-0000-0000000000c4", "c4", "Clínica Vitalle", "CV", "var(--ciano)", "clinica", "Essencial", 890, 3, "set/2025", "ok", null, "Em dia", "03/08", "Paga", "paga em 03/07"],
  ["ce000000-0000-0000-0000-0000000000c5", "c5", "Rota 66 Burger", "R6", "var(--erro)", "restaurante", "Essencial", 890, 4, "jun/2026", "atencao", "WhatsApp desconectado", "Em dia", "08/08", "Aberta", "vence 18/07"],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

for (const [uid, chave, nome, ini, cor, seg, plano, mrr, usr, desde, saude, saudeMsg, pag, prox, fat, fatVenc] of CONTAS) {
  await client.query(
    `INSERT INTO central_contas
       (id, chave, nome, iniciais, cor, segmento, plano, mrr, usuarios, desde, saude, saude_msg, pagamento, proxima_cobranca, fatura, fatura_venc, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) ON CONFLICT (id) DO NOTHING`,
    [uid, chave, nome, ini, cor, seg, plano, mrr, usr, desde, saude, saudeMsg, pag, prox, fat, fatVenc, SISTEMA],
  );
}

const c = await client.query(
  "SELECT count(*) c, sum(mrr) mrr FROM central_contas WHERE is_deleted = false",
);
console.log(`OK — contas: ${c.rows[0].c} · MRR total: R$ ${c.rows[0].mrr}`);
await client.end();
