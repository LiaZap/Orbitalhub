#!/usr/bin/env node
// @ts-check
/**
 * Seed de Cobranças/Orçamentos — as MESMAS 5 linhas do mock coerente
 * (src/lib/mocks/cobrancas.ts, LINHAS + descrições varejo), conta merlos.
 * ORC-042 = Grupo Revenda SP · R$ 6.800 (a mesma oportunidade do Funil).
 * Idempotente: uuids fixos + ON CONFLICT DO NOTHING. Ordem asc → 042 mais recente.
 *
 * Uso: DATABASE_URL=... node scripts/seed-cobrancas.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

/** @type {{uid:string,numero:string,cliente:string,descricao:string,tipo:string,forma:string,centavos:number,venc:string,status:string}[]} */
const LINHAS = [
  { uid: "dddddddd-0000-0000-0000-000000000038", numero: "ORC-038", cliente: "Pedro Alves", descricao: "Reserva Coleção Inverno", tipo: "Único", forma: "PIX", centavos: 14900, venc: "2026-07-05", status: "Recusado" },
  { uid: "dddddddd-0000-0000-0000-000000000039", numero: "ORC-039", cliente: "Juliana Rocha", descricao: "Pedido #4321 · link de pagamento", tipo: "Único", forma: "Cartão", centavos: 39000, venc: "2026-07-10", status: "Aguardando" },
  { uid: "dddddddd-0000-0000-0000-000000000040", numero: "ORC-040", cliente: "Fernanda Costa", descricao: "Kit presente corporativo", tipo: "Único", forma: "PIX", centavos: 18900, venc: "2026-07-08", status: "Pago" },
  { uid: "dddddddd-0000-0000-0000-000000000041", numero: "ORC-041", cliente: "Condomínio Jardins", descricao: "Uniformes corporativos · 12 un", tipo: "Recorrente", forma: "Boleto", centavos: 230000, venc: "2026-07-25", status: "Aceito" },
  { uid: "dddddddd-0000-0000-0000-000000000042", numero: "ORC-042", cliente: "Grupo Revenda SP", descricao: "Pedido atacado · 40 peças", tipo: "Único", forma: "PIX", centavos: 680000, venc: "2026-07-20", status: "Enviado" },
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const l of LINHAS) {
  await client.query(
    `INSERT INTO contas_cobrancas (id, conta_id, numero, cliente, descricao, tipo, forma, valor_centavos, vencimento, status, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING`,
    [l.uid, contaId, l.numero, l.cliente, l.descricao, l.tipo, l.forma, l.centavos, l.venc, l.status, SISTEMA],
  );
}

const cnt = await client.query("SELECT count(*) c FROM contas_cobrancas WHERE is_deleted = false");
console.log(`OK — cobranças: ${cnt.rows[0].c}`);
await client.end();
