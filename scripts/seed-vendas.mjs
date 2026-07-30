#!/usr/bin/env node
// @ts-check
/**
 * Seed de Vendas — pedidos + produtos, os MESMOS do mock coerente
 * (src/lib/mocks/vendas.ts), conta merlos. BT-201 nasce divergente (o botão de
 * sincronizar com o Bling só aparece em quem está divergente).
 * Idempotente: uuids fixos + ON CONFLICT DO NOTHING. Insere em ordem CRONOLÓGICA
 * (mais antigo primeiro) — a query usa DESC, então o topo fica #4321 (mais novo),
 * como o protótipo, e continua certo com ingestão real.
 *
 * Uso: DATABASE_URL=... node scripts/seed-vendas.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

const PEDIDOS = [
  ["eeeeeeee-0000-0000-0000-000000004316", "#4316", "Mercado Livre", "Aline Castro", 12900, "Cancelado", "09/07"],
  ["eeeeeeee-0000-0000-0000-000000004317", "#4317", "Nuvem Shop", "Marcos Paulo", 31240, "Entregue", "10/07"],
  ["eeeeeeee-0000-0000-0000-000000004318", "#4318", "Shopee", "Renata Dias", 7490, "Enviado", "ontem"],
  ["eeeeeeee-0000-0000-0000-000000004319", "#4319", "TikTok Shop", "Bruna Ferraz", 9650, "Enviado", "ontem"],
  ["eeeeeeee-0000-0000-0000-000000004320", "#4320", "Nuvem Shop", "Tatiane Souza", 18990, "Pago", "hoje"],
  ["eeeeeeee-0000-0000-0000-000000004321", "#4321", "Mercado Livre", "Camila Ribeiro", 21980, "Pago", "hoje"],
];

const PRODUTOS = [
  ["ffffffff-0000-0000-0000-0000000000f1", "VM-114", "Vestido Midi Terracota", 4, 12, false, 18990, "Sincronizado com Bling", "atencao"],
  ["ffffffff-0000-0000-0000-0000000000f2", "BT-201", "Blusa Tricô Off-white", 3, 4, true, 14900, "Divergência de estoque", "bubble-out"],
  ["ffffffff-0000-0000-0000-0000000000f3", "SP-088", "Saia Plissada Grafite", 4, 21, false, 11990, "Sincronizado com Bling", "primario"],
  ["ffffffff-0000-0000-0000-0000000000f4", "KP-010", "Kit Presente Inverno", 2, 9, false, 24990, "Sincronizado com Bling", "sucesso"],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const [uid, numero, canal, cliente, cents, status, data] of PEDIDOS) {
  await client.query(
    `INSERT INTO contas_pedidos (id, conta_id, numero, canal, cliente, valor_centavos, status, data_rotulo, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, numero, canal, cliente, cents, status, data, SISTEMA],
  );
}
for (const [uid, sku, nome, canais, estoque, baixo, cents, sync, tinta] of PRODUTOS) {
  await client.query(
    `INSERT INTO contas_produtos (id, conta_id, sku, nome, canais, estoque, estoque_baixo, preco_centavos, sync, tinta, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, sku, nome, canais, estoque, baixo, cents, sync, tinta, SISTEMA],
  );
}

const c = await client.query("SELECT (SELECT count(*) FROM contas_pedidos) p, (SELECT count(*) FROM contas_produtos) pr");
console.log(`OK — pedidos: ${c.rows[0].p} · produtos: ${c.rows[0].pr}`);
await client.end();
