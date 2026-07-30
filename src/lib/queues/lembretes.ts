/**
 * Fila de lembretes (BullMQ + Redis 6380). SEM `server-only`: importada tanto
 * pelas server actions (enfileiram) quanto pelo worker (consome conexão + nome).
 *
 * Regra de negócio (docs/regras-negocio.md §6): lembrete é SEMPRE job de fila,
 * idempotente, com DLQ. Aqui: jobId determinístico por compromisso, retry 3x com
 * backoff exponencial, e a `failed` nativa do BullMQ como DLQ.
 */
import { Queue } from "bullmq";

export const NOME_FILA_LEMBRETES = "lembretes";

/**
 * Conexão Redis. Em produção (EasyPanel) o Redis exige AUTH e vem como uma URL
 * única — use `REDIS_URL` (redis://default:senha@host:porta; rediss:// liga TLS).
 * Em dev cai no host/porta do docker-compose (6380), com REDIS_PASSWORD opcional.
 */
type OpcoesRedis = {
  host: string;
  port: number;
  username?: string;
  password?: string;
  tls?: Record<string, never>;
};

function opcoesRedis(): OpcoesRedis {
  const url = process.env.REDIS_URL?.trim();
  if (url) {
    const u = new URL(url);
    const opts: OpcoesRedis = { host: u.hostname, port: Number(u.port || 6379) };
    if (u.username) opts.username = decodeURIComponent(u.username);
    if (u.password) opts.password = decodeURIComponent(u.password);
    if (u.protocol === "rediss:") opts.tls = {};
    return opts;
  }
  return {
    host: process.env.REDIS_HOST ?? "127.0.0.1",
    port: Number(process.env.REDIS_PORT ?? 6380),
    password: process.env.REDIS_PASSWORD || undefined,
  };
}

export const conexaoRedis = opcoesRedis();

/**
 * Conexão do PRODUTOR (actions que enfileiram): FALHA RÁPIDO se o Redis estiver
 * fora. Sem isto, o retryStrategy padrão reconecta pra sempre e `add()/remove()`
 * TRAVAM depois do INSERT já commitado — a request estola e o try/catch da action
 * nunca dispara. Com `retryStrategy` que desiste, o `add()` rejeita e o catch age.
 * (O worker usa `conexaoRedis` puro — precisa reconectar pra sempre.)
 */
const conexaoProdutor = {
  ...conexaoRedis,
  enableOfflineQueue: false,
  maxRetriesPerRequest: 2,
  retryStrategy: (tentativas: number) => (tentativas > 3 ? null : Math.min(tentativas * 200, 1500)),
};

/** Origem do lembrete: compromisso da Agenda ou vencimento de Cobrança. */
export type AlvoLembrete = "agenda" | "cobranca";

export interface DadosLembrete {
  alvo: AlvoLembrete;
  /** Id do compromisso (agenda) ou da cobrança. */
  id: string;
  /** Multi-tenant: o worker roda sem sessão — toda query filtra por este id. */
  contaId: string;
}

/** jobId determinístico: 1 lembrete por alvo+id ⇒ idempotente por natureza.
 *  (BullMQ NÃO aceita ":" em custom job id — por isso hífen.) */
export function jobIdLembrete(alvo: AlvoLembrete, id: string): string {
  return `lembrete-${alvo}-${id}`;
}

// Singleton pinado em globalThis (sobrevive ao HMR do Next, como o realtime bus).
const g = globalThis as typeof globalThis & { __orbitalFilaLembretes?: Queue<DadosLembrete> };

function fila(): Queue<DadosLembrete> {
  if (!g.__orbitalFilaLembretes) {
    const q = new Queue<DadosLembrete>(NOME_FILA_LEMBRETES, {
      connection: conexaoProdutor,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 60_000 },
        removeOnComplete: 500,
        removeOnFail: 1000,
      },
    });
    // Sem listener, o erro de conexão do ioredis fica sem tratamento (ruído/risco).
    q.on("error", (e) => console.error("[lembretes] erro na fila (redis):", e.message));
    g.__orbitalFilaLembretes = q;
  }
  return g.__orbitalFilaLembretes;
}

/**
 * Enfileira (ou reagenda) o lembrete de um compromisso, disparando em `delayMs`.
 * Remove um job anterior de mesmo id antes (reagendamento idempotente).
 */
export async function agendarLembrete(dados: DadosLembrete, delayMs: number): Promise<string> {
  const jobId = jobIdLembrete(dados.alvo, dados.id);
  const f = fila();
  await f.remove(jobId).catch(() => {});
  await f.add("disparar", dados, { jobId, delay: Math.max(0, delayMs) });
  return jobId;
}

/** Cancela o lembrete agendado (edição/soft-delete do alvo). */
export async function cancelarLembrete(alvo: AlvoLembrete, id: string): Promise<void> {
  await fila()
    .remove(jobIdLembrete(alvo, id))
    .catch(() => {});
}
