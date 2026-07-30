#!/usr/bin/env node
// @ts-check
/**
 * Seed de Criativos (contas_criativos) — os MESMOS 8 do mock coerente
 * (src/lib/mocks/criativos.ts CRIATIVOS). COERÊNCIA: 3 em "aguardando"
 * (= CRIATIVOS_AGUARDANDO, badge da sidebar). Idempotente.
 * Uso: DATABASE_URL=... node scripts/seed-criativos.mjs
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

// [id, chave, coluna, titulo, tipo, prazo, campanha, autor, autorIniciais, legenda]
const CRIATIVOS = [
  ["cc000000-0000-0000-0000-0000000000c1", "c1", "producao", "Vídeo · Frete grátis SP", "Vídeo", "18/07", "Sempre no ar", "Lucas", "LT", "Frete grátis para toda a cidade de São Paulo nas compras acima de R$ 199. Aproveite pelo link da bio."],
  ["cc000000-0000-0000-0000-0000000000c2", "c2", "producao", "Story · Cupom MERLOS10", "Story", "20/07", "Sempre no ar", "Bia", "BA", "Primeira compra na Merlos? O cupom MERLOS10 te dá 10% OFF. Arrasta pra cima e escolhe a sua peça."],
  ["cc000000-0000-0000-0000-0000000000c3", "c3", "aguardando", "Carrossel · Coleção Inverno", "Carrossel", "15/07", "Coleção Inverno", "Lucas", "LT", "A Coleção Inverno chegou na Merlos. Peças em lã merino, do 36 ao 46, com 15% OFF na primeira compra usando o cupom MERLOS10. Corre que é por tempo limitado!"],
  ["cc000000-0000-0000-0000-0000000000c4", "c4", "aguardando", "Imagem · Vestido Midi Terracota", "Imagem", "15/07", "Coleção Inverno", "Bia", "BA", "O vestido midi terracota que você viu no feed voltou ao estoque · poucas unidades no M e no G. Garanta o seu pelo link da bio."],
  ["cc000000-0000-0000-0000-0000000000c5", "c5", "aguardando", "Vídeo · Depoimento de cliente", "Vídeo", "17/07", "Coleção Inverno", "Lucas", "LT", '"Comprei sem esperar muito e virei cliente." A Fernanda contou como foi a experiência com a Merlos. Assista até o final!'],
  ["cc000000-0000-0000-0000-0000000000c6", "c6", "aprovado", "Imagem · Kit Presente", "Imagem", "14/07", "Coleção Inverno", "Bia", "BA", "Kit Presente Merlos: embalagem, cartão escrito à mão e a peça que ela já queria. Monte o seu pelo link da bio."],
  ["cc000000-0000-0000-0000-0000000000c7", "c7", "publicado", "Carrossel · Liquidação Junho", "Carrossel", "28/06", "Liquidação Junho", "Lucas", "LT", "Últimos dias da Liquidação Junho: até 40% OFF nas peças selecionadas. Arraste para ver os looks."],
  ["cc000000-0000-0000-0000-0000000000c8", "c8", "publicado", "Story · Lançamento Inverno", "Story", "01/07", "Coleção Inverno", "Bia", "BA", "Hoje é dia de lançamento. A Coleção Inverno entra no ar às 19h — ative o lembrete."],
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) { console.error("Conta 'merlos' não existe."); process.exit(1); }
const contaId = rows[0].id;

for (const [uid, chave, coluna, titulo, tipo, prazo, campanha, autor, ini, legenda] of CRIATIVOS) {
  await client.query(
    `INSERT INTO contas_criativos (id, conta_id, chave, coluna, titulo, tipo, prazo, campanha, autor, autor_iniciais, legenda, modified_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (id) DO NOTHING`,
    [uid, contaId, chave, coluna, titulo, tipo, prazo, campanha, autor, ini, legenda, SISTEMA],
  );
}
const c = await client.query("SELECT count(*) c, count(*) FILTER (WHERE coluna='aguardando') a FROM contas_criativos WHERE conta_id=$1 AND is_deleted=false", [contaId]);
console.log(`OK — criativos: ${c.rows[0].c} (aguardando: ${c.rows[0].a})`);
await client.end();
