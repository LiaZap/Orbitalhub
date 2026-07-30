#!/usr/bin/env node
// @ts-check
/**
 * Seed de Configurações · Usuários & Auditoria — os MESMOS do mock coerente
 * (src/lib/mocks/configuracoes.ts). `chave` = id estável do protótipo (u1…/a1…).
 * A auditoria é inserida do MAIS ANTIGO ao MAIS NOVO (a3→a2→a1) para que a query
 * (created_at desc) mostre a1 no topo, igual ao protótipo. Idempotente.
 *
 * Uso: DATABASE_URL=... node scripts/seed-configuracoes.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, chave, nome, iniciais, cor, email, papel, status, ultimo_acesso]
const USUARIOS = [
  ["d5000000-0000-0000-0000-000000000001", "u1", "João Melo", "JM", "var(--primario)", "joao@merlos.com.br", "Dono", "Ativo", "agora"],
  ["d5000000-0000-0000-0000-000000000002", "u2", "Paula Merlos", "PM", "var(--atencao)", "paula@merlos.com.br", "Gestor", "Convite pendente", "—"],
  ["d5000000-0000-0000-0000-000000000003", "u3", "Maria Santos", "MS", "var(--ciano)", "maria@merlos.com.br", "Vendedor", "Ativo", "há 5 min"],
  ["d5000000-0000-0000-0000-000000000004", "u4", "João Pereira", "JP", "var(--sucesso)", "jpereira@merlos.com.br", "Vendedor", "Ativo", "ontem"],
  ["d5000000-0000-0000-0000-000000000005", "u5", "Ana Lima", "AL", "var(--erro)", "ana@merlos.com.br", "Vendedor", "Ativo", "há 2h"],
];

// [id, chave, prefixo, alvo, sufixo, quando] — do mais antigo ao mais novo
const AUDITORIA = [
  ["d6000000-0000-0000-0000-0000000000a3", "a3", "Convite reenviado para", "Paula Merlos", "", "11/07"],
  ["d6000000-0000-0000-0000-0000000000a2", "a2", "Papel de", "Ana Lima", "alterado para Vendedor por João", "10/07"],
  ["d6000000-0000-0000-0000-0000000000a1", "a1", "João convidou", "Paula Merlos", "como Gestor", "hoje, 08:12"],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const [uid, chave, nome, iniciais, cor, email, papel, status, ultimo] of USUARIOS) {
  await client.query(
    `INSERT INTO contas_usuarios (id, conta_id, chave, nome, iniciais, cor, email, papel, status, ultimo_acesso, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, chave, nome, iniciais, cor, email, papel, status, ultimo, SISTEMA],
  );
}
for (const [uid, chave, prefixo, alvo, sufixo, quando] of AUDITORIA) {
  await client.query(
    `INSERT INTO contas_auditoria (id, conta_id, chave, prefixo, alvo, sufixo, quando, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, chave, prefixo, alvo, sufixo, quando, SISTEMA],
  );
}

const c = await client.query(
  `SELECT
     (SELECT count(*) FROM contas_usuarios  WHERE conta_id=$1 AND is_deleted=false) u,
     (SELECT count(*) FROM contas_auditoria WHERE conta_id=$1 AND is_deleted=false) a`,
  [contaId],
);
console.log(`OK — usuários:${c.rows[0].u} auditoria:${c.rows[0].a}`);
await client.end();
