/**
 * Worker de lembretes — processo Node SEPARADO (`npm run worker`), fora do Next.
 * Consome a fila `lembretes` (BullMQ/Redis 6380) e dispara o WhatsApp na hora.
 *
 * Serve DOIS alvos com o MESMO fluxo (idempotência → reserva → envia → marca):
 *   - agenda:   compromisso; telefone via conversa vinculada.
 *   - cobranca: vencimento; telefone na própria linha.
 *
 * Imports RELATIVOS de propósito: roda sob tsx (não sob o bundler do Next), então
 * NÃO usa o alias `@/` nem toca em módulos com `server-only` (envio.ts, queries/*,
 * bus.ts, auth). Só a camada crua de dados (`../db`) e o Uazapi limpo.
 *
 * Multi-tenant: `contaId` vem no payload e TODA query filtra por ele.
 */
import "./carregar-env"; // PRIMEIRO: popula process.env antes de ../db criar o Pool
import { Worker, type Job } from "bullmq";
import { and, eq, inArray, ne } from "drizzle-orm";

import { db } from "../db";
import { contasAgenda } from "../db/schema/agenda";
import { contasCobrancas } from "../db/schema/cobrancas";
import { contasConversas } from "../db/schema/conversas";
import { configUazapiDoEnv, enviarTexto } from "../integracoes/uazapi";
import { conexaoRedis, NOME_FILA_LEMBRETES, type AlvoLembrete, type DadosLembrete } from "./lembretes";

/** Autor das escritas automáticas (sem sessão) — mesmo zero-uuid do resto do app. */
const SISTEMA = "00000000-0000-0000-0000-000000000000";

type StatusMarca = "enviado" | "erro" | "sem_destino" | "sem_token";

/** O que o disparo precisa, resolvido do alvo. `null` = inexistente/deletado. */
interface Resolucao {
  status: string;
  telefone: string | null;
  texto: string;
}

function textoAgenda(c: typeof contasAgenda.$inferSelect): string {
  const hora = c.inicia_em.slice(11, 16); // "HH:MM" do wall-clock
  return `⏰ Lembrete: ${c.titulo} às ${hora}. Até já!`;
}

/** Fuso de negócio (UTC-3) — mesma âncora de calculo-lembrete. */
const FUSO_NEGOCIO_MIN = 180;

function textoCobranca(c: typeof contasCobrancas.$inferSelect): string {
  const [a, m, d] = c.vencimento.split("-");
  const valor = `R$ ${(c.valor_centavos / 100).toFixed(2).replace(".", ",")}`;
  // Palavra derivada do gap REAL até o vencimento (o disparo pode cair no dia do
  // vencimento) — nunca fixar "amanhã", que contradiz a data quando vence hoje.
  const hojeIso = new Date(Date.now() - FUSO_NEGOCIO_MIN * 60_000).toISOString().slice(0, 10);
  const dias = Math.round((Date.parse(`${c.vencimento}T00:00:00Z`) - Date.parse(`${hojeIso}T00:00:00Z`)) / 86_400_000);
  const quando =
    dias <= 0 ? "vence hoje" : dias === 1 ? "vence amanhã" : `vence em ${d}/${m}`;
  return `💳 Lembrete: a cobrança ${c.numero} de ${valor} ${quando}. Qualquer dúvida, é só chamar!`;
}

/** Carrega o alvo (tenant + não deletado) e resolve telefone + texto. */
async function resolver(alvo: AlvoLembrete, id: string, contaId: string): Promise<Resolucao | null> {
  if (alvo === "agenda") {
    const [c] = await db
      .select()
      .from(contasAgenda)
      .where(and(eq(contasAgenda.id, id), eq(contasAgenda.conta_id, contaId), eq(contasAgenda.is_deleted, false)))
      .limit(1);
    if (!c) return null;
    // Telefone só existe via conversa WhatsApp vinculada.
    let telefone: string | null = null;
    if (c.lembrete_whatsapp && c.conversa_id) {
      const [conv] = await db
        .select({ canal: contasConversas.canal, ident: contasConversas.contato_identificador })
        .from(contasConversas)
        .where(and(eq(contasConversas.id, c.conversa_id), eq(contasConversas.conta_id, contaId), eq(contasConversas.is_deleted, false)))
        .limit(1);
      if (conv && conv.canal === "whatsapp") telefone = conv.ident;
    }
    return { status: c.lembrete_status, telefone, texto: textoAgenda(c) };
  }

  const [c] = await db
    .select()
    .from(contasCobrancas)
    .where(and(eq(contasCobrancas.id, id), eq(contasCobrancas.conta_id, contaId), eq(contasCobrancas.is_deleted, false)))
    .limit(1);
  if (!c) return null;
  const telefone = c.lembrete_whatsapp && c.telefone ? c.telefone : null;
  return { status: c.lembrete_status, telefone, texto: textoCobranca(c) };
}

/** Reserva idempotente: só passa de pendente/erro → enviando. `false` = já em andamento. */
async function reservar(alvo: AlvoLembrete, id: string, contaId: string): Promise<boolean> {
  const set = { lembrete_status: "enviando", updated_at: new Date(), modified_by: SISTEMA };
  if (alvo === "agenda") {
    const r = await db
      .update(contasAgenda)
      .set(set)
      .where(and(eq(contasAgenda.id, id), eq(contasAgenda.conta_id, contaId), eq(contasAgenda.is_deleted, false), inArray(contasAgenda.lembrete_status, ["pendente", "erro"])))
      .returning({ id: contasAgenda.id });
    return r.length > 0;
  }
  const r = await db
    .update(contasCobrancas)
    .set(set)
    .where(and(eq(contasCobrancas.id, id), eq(contasCobrancas.conta_id, contaId), eq(contasCobrancas.is_deleted, false), inArray(contasCobrancas.lembrete_status, ["pendente", "erro"])))
    .returning({ id: contasCobrancas.id });
  return r.length > 0;
}

/** Marca o status final (nunca sobrescreve um já 'enviado'). */
async function marcar(alvo: AlvoLembrete, id: string, contaId: string, status: StatusMarca): Promise<void> {
  const set = {
    lembrete_status: status,
    ...(status === "enviado" ? { lembrete_enviado_em: new Date() } : {}),
    updated_at: new Date(),
    modified_by: SISTEMA,
  };
  if (alvo === "agenda") {
    await db
      .update(contasAgenda)
      .set(set)
      .where(and(eq(contasAgenda.id, id), eq(contasAgenda.conta_id, contaId), eq(contasAgenda.is_deleted, false), ne(contasAgenda.lembrete_status, "enviado")));
    return;
  }
  await db
    .update(contasCobrancas)
    .set(set)
    .where(and(eq(contasCobrancas.id, id), eq(contasCobrancas.conta_id, contaId), eq(contasCobrancas.is_deleted, false), ne(contasCobrancas.lembrete_status, "enviado")));
}

/**
 * Fluxo único (vale para agenda e cobrança):
 *   idempotência (já enviado) → sem destino → sem token → RESERVA → envia → marca.
 * ponytail: at-least-once vira at-most-once no crash raro entre enviar e marcar
 *   (mensagem sai, status fica 'enviando') — sem dedupe no provedor, é o troco certo.
 */
async function processar(job: Job<DadosLembrete>): Promise<{ resultado: string }> {
  const { alvo, id, contaId } = job.data;

  const info = await resolver(alvo, id, contaId);
  if (!info) return { resultado: "inexistente" };
  if (info.status === "enviado") return { resultado: "ja_enviado" };
  if (!info.telefone) {
    await marcar(alvo, id, contaId, "sem_destino");
    return { resultado: "sem_destino" };
  }

  const config = configUazapiDoEnv();
  if (!config) {
    await marcar(alvo, id, contaId, "sem_token");
    return { resultado: "sem_token" };
  }

  if (!(await reservar(alvo, id, contaId))) return { resultado: "ja_em_andamento" };

  const envio = await enviarTexto(config, info.telefone, info.texto);
  if (!envio.enviado) {
    // Token existe mas o provedor não entregou → transitório: throw → retry → DLQ.
    await marcar(alvo, id, contaId, "erro");
    throw new Error(`Uazapi não entregou o lembrete: ${envio.motivo ?? "motivo desconhecido"}`);
  }

  await marcar(alvo, id, contaId, "enviado");
  return { resultado: "enviado" };
}

const worker = new Worker<DadosLembrete>(NOME_FILA_LEMBRETES, processar, {
  connection: conexaoRedis,
  concurrency: 5,
});

worker.on("completed", (job, ret) =>
  console.log(`[lembretes] job ${job.id} → ${(ret as { resultado: string }).resultado}`),
);
worker.on("failed", (job, err) =>
  console.error(`[lembretes] job ${job?.id} FALHOU (tentativa ${job?.attemptsMade}): ${err.message}`),
);

console.log(`[lembretes] worker no ar · fila "${NOME_FILA_LEMBRETES}" · redis ${conexaoRedis.host}:${conexaoRedis.port}`);

async function encerrar() {
  console.log("[lembretes] encerrando…");
  await worker.close();
  process.exit(0);
}
process.on("SIGINT", encerrar);
process.on("SIGTERM", encerrar);
