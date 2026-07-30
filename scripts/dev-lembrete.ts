/**
 * Dev helper: agenda um lembrete de TESTE que dispara em N segundos, vinculado à
 * primeira conversa WhatsApp da conta merlos — para exercitar o worker de verdade.
 *
 * Uso: tsx scripts/dev-lembrete.ts [segundos=5]
 * Depois rode `npm run worker` e observe o disparo + o status no banco.
 */
import "../src/lib/queues/carregar-env";
import { and, eq } from "drizzle-orm";

import { db } from "../src/lib/db";
import { contas } from "../src/lib/db/schema/contas";
import { contasConversas } from "../src/lib/db/schema/conversas";
import { contasAgenda } from "../src/lib/db/schema/agenda";
import { agendarLembrete } from "../src/lib/queues/lembretes";

const SISTEMA = "00000000-0000-0000-0000-000000000000";
const segundos = Number(process.argv[2] ?? 5);
const statusInicial = process.argv[3] ?? "pendente"; // p/ testar a reserva idempotente

function wallClock(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

const [conta] = await db.select({ id: contas.id }).from(contas).where(eq(contas.slug, "merlos")).limit(1);
if (!conta) throw new Error("conta merlos não encontrada");

const [conv] = await db
  .select({ id: contasConversas.id, nome: contasConversas.contato_nome, tel: contasConversas.contato_identificador })
  .from(contasConversas)
  .where(and(eq(contasConversas.conta_id, conta.id), eq(contasConversas.canal, "whatsapp"), eq(contasConversas.is_deleted, false)))
  .limit(1);
if (!conv) throw new Error("nenhuma conversa WhatsApp na conta merlos");

const inicia = new Date(Date.now() + 10 * 60_000); // evento 10 min à frente (futuro)
const [nova] = await db
  .insert(contasAgenda)
  .values({
    conta_id: conta.id,
    conversa_id: conv.id,
    titulo: "Lembrete de verdade (teste)",
    inicia_em: wallClock(inicia),
    duracao_min: 30,
    tipo: "follow",
    pessoa: "Teste",
    lembrete: "teste",
    lembrete_offset_min: 15,
    lembrete_whatsapp: true,
    lembrar_em: wallClock(new Date(inicia.getTime() - 15 * 60_000)),
    lembrete_status: statusInicial,
    modified_by: SISTEMA,
  })
  .returning({ id: contasAgenda.id });

const jobId = await agendarLembrete({ alvo: "agenda", id: nova!.id, contaId: conta.id }, segundos * 1000);
console.log(`agendado: compromisso=${nova!.id} conversa="${conv.nome}" tel=${conv.tel} job=${jobId} dispara_em=${segundos}s`);
process.exit(0);
