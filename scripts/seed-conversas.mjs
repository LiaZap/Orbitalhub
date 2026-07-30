#!/usr/bin/env node
// @ts-check
/**
 * Seed do inbox — insere as conversas de exemplo no Postgres (conta merlos).
 * Idempotente: uuids fixos + provedor_msg_id deterministico (unique dedupe).
 *
 * Uso: DATABASE_URL=... node scripts/seed-conversas.mjs
 * Os atendentes usam os MESMOS uuids de src/lib/db/queries/conversas.ts.
 */
import { Client } from "pg";

const SISTEMA = "00000000-0000-0000-0000-000000000000";
const MARIA = "11111111-1111-1111-1111-111111111111";
const JOAO = "22222222-2222-2222-2222-222222222222";
const ANA = "33333333-3333-3333-3333-333333333333";

/** @type {{uid:string,nome:string,ident:string,etiqueta:string,status:string,atrib:string|null,naoLidas:number,msgs:{autor:string,texto:string}[]}[]} */
const CONVERSAS = [
  { uid: "aaaaaaaa-0000-0000-0000-000000000001", nome: "Carla Mendes", ident: "5511987654321", etiqueta: "Lead novo", status: "aberta", atrib: null, naoLidas: 2, msgs: [
    { autor: "recebida", texto: "Oi! Vi o anúncio do vestido midi terracota no Instagram. Ainda tem no tamanho M?" },
    { autor: "enviada", texto: "Olá, Carla! Tudo bem? Temos sim · o último M do terracota acabou de voltar ao estoque." },
    { autor: "recebida", texto: "Perfeito! Quanto fica com frete para Pinheiros?" },
    { autor: "nota", texto: "Cliente veio da campanha Coleção Inverno. Oferecer o cupom MERLOS10 se pedir desconto." },
  ] },
  { uid: "aaaaaaaa-0000-0000-0000-000000000002", nome: "Roberto Silva", ident: "5511976541098", etiqueta: "Orçamento", status: "aguardando", atrib: MARIA, naoLidas: 0, msgs: [
    { autor: "recebida", texto: "Gostei da saia plissada e da blusa de tricô. Pode fazer por R$ 250 as duas?" },
    { autor: "enviada", texto: "Bom dia, Roberto! Consigo fazer R$ 268 no PIX · já com frete incluso. Fechamos?" },
  ] },
  { uid: "aaaaaaaa-0000-0000-0000-000000000003", nome: "Fernanda Costa", ident: "5511965432187", etiqueta: "Pós-venda", status: "resolvida", atrib: ANA, naoLidas: 0, msgs: [
    { autor: "enviada", texto: "Oi, Fernanda! Seu pedido #4310 saiu para entrega hoje." },
    { autor: "recebida", texto: "Chegou tudo certinho, obrigada!" },
    { autor: "enviada", texto: "Que ótimo! Qualquer coisa é só chamar. Bom uso!" },
  ] },
  { uid: "aaaaaaaa-0000-0000-0000-000000000004", nome: "Grupo Revenda SP", ident: "5511954327766", etiqueta: "Orçamento", status: "aberta", atrib: null, naoLidas: 1, msgs: [
    { autor: "recebida", texto: "Bom dia! Somos revendedores na zona sul. Precisamos da tabela de atacado atualizada." },
  ] },
  { uid: "aaaaaaaa-0000-0000-0000-000000000005", nome: "Juliana Rocha", ident: "5511943215544", etiqueta: "Lead novo", status: "aberta", atrib: MARIA, naoLidas: 0, msgs: [
    { autor: "recebida", texto: "Tem no tamanho M?" },
    { autor: "enviada", texto: "Oi, Juliana! Qual peça você viu? Me manda um print que eu confirmo o estoque." },
  ] },
  { uid: "aaaaaaaa-0000-0000-0000-000000000006", nome: "Pedro Alves", ident: "5511932108899", etiqueta: "Pós-venda", status: "aguardando", atrib: JOAO, naoLidas: 0, msgs: [
    { autor: "recebida", texto: "Como faço a troca?" },
    { autor: "enviada", texto: "Oi, Pedro! A troca é gratuita em até 30 dias. Vou te enviar a etiqueta de postagem." },
  ] },
];

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

const { rows } = await client.query("SELECT id FROM contas WHERE slug = 'merlos' AND is_deleted = false LIMIT 1");
if (!rows.length) {
  console.error("Conta 'merlos' não existe. Rode o seed da conta primeiro.");
  process.exit(1);
}
const contaId = rows[0].id;

for (const c of CONVERSAS) {
  await client.query(
    `INSERT INTO contas_conversas (id, conta_id, canal, contato_nome, contato_identificador, etiqueta, status, atribuida_a, nao_lidas, modified_by)
     VALUES ($1,$2,'whatsapp',$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
    [c.uid, contaId, c.nome, c.ident, c.etiqueta, c.status, c.atrib, String(c.naoLidas), SISTEMA],
  );
  for (let i = 0; i < c.msgs.length; i++) {
    const m = c.msgs[i];
    await client.query(
      `INSERT INTO contas_conversas_mensagens (conta_id, conversa_id, autor, texto, provedor_msg_id, modified_by)
       VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (conta_id, provedor_msg_id) DO NOTHING`,
      [contaId, c.uid, m.autor, m.texto, `seed-${c.uid}-${i}`, SISTEMA],
    );
  }
}

const cnt = await client.query("SELECT (SELECT count(*) FROM contas_conversas) c, (SELECT count(*) FROM contas_conversas_mensagens) m");
console.log(`OK — conversas: ${cnt.rows[0].c} · mensagens: ${cnt.rows[0].m}`);
await client.end();
