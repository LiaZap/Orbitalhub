#!/usr/bin/env node
// @ts-check
/**
 * Seed de Financeiro · Empresas/Lojas — as MESMAS 2 lojas do mock coerente
 * (src/lib/mocks/financeiro-base.ts), conta merlos. Saldos em centavos.
 * Coerência: Pinheiros + Online ancoram o "saldo em caixa" da tela.
 * Idempotente: uuids fixos + ON CONFLICT DO NOTHING.
 *
 * Uso: DATABASE_URL=... node scripts/seed-financeiro-empresas.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, chave, nome, apelido, tipo, razao, cnpj, ie, regime, cor]
// `chave` (l1/l2) casa com os mapas de agregado do relatório (faturamento/custos/contas/folha).
const EMPRESAS = [
  ["a1a1a1a1-0000-0000-0000-0000000000e1", "l1", "Merlos Pinheiros", "Pinheiros", "Loja física · São Paulo", "Merlos Comércio de Moda Ltda", "12.345.678/0001-90", "123.456.789.110", "Simples Nacional", "var(--primario)"],
  ["a1a1a1a1-0000-0000-0000-0000000000e2", "l2", "Merlos Online", "Online", "E-commerce · marketplaces", "Merlos Digital Ltda", "23.456.789/0001-01", "Isento", "Simples Nacional", "var(--ciano)"],
];

const BANCOS = [
  ["b1b1b1b1-0000-0000-0000-0000000000b1", "a1a1a1a1-0000-0000-0000-0000000000e1", "Itaú PJ", "ag 0912 · cc 34567-8", 1487000],
  ["b1b1b1b1-0000-0000-0000-0000000000b2", "a1a1a1a1-0000-0000-0000-0000000000e2", "Nubank PJ", "ag 0001 · cc 778899-0", 1931000],
  ["b1b1b1b1-0000-0000-0000-0000000000b3", "a1a1a1a1-0000-0000-0000-0000000000e2", "Mercado Pago", "carteira digital", 800000],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const [uid, chave, nome, apelido, tipo, razao, cnpj, ie, regime, cor] of EMPRESAS) {
  await client.query(
    `INSERT INTO contas_empresas (id, conta_id, chave, nome, apelido, tipo, razao, cnpj, ie, regime, cor, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, chave, nome, apelido, tipo, razao, cnpj, ie, regime, cor, SISTEMA],
  );
}
for (const [uid, empresaId, banco, detalhe, cents] of BANCOS) {
  await client.query(
    `INSERT INTO contas_empresas_bancos (id, conta_id, empresa_id, banco, detalhe, saldo_centavos, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, empresaId, banco, detalhe, cents, SISTEMA],
  );
}

const c = await client.query("SELECT (SELECT count(*) FROM contas_empresas) e, (SELECT count(*) FROM contas_empresas_bancos) b");
console.log(`OK — empresas: ${c.rows[0].e} · bancos: ${c.rows[0].b}`);
await client.end();
