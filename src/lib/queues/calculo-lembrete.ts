/**
 * Matemática pura do agendamento de lembretes (sem server-only, sem I/O) — usada
 * pela action que enfileira, pelo worker (import relativo) e pelos testes.
 */

/**
 * `inicia_em` (wall-clock "YYYY-MM-DD HH:MM:SS") menos `offsetMin` → instante de
 * disparo, no MESMO formato wall-clock. Aritmética em UTC só para não depender do
 * fuso do processo (o valor é wall-clock dos dois lados).
 */
export function calcularLembrarEm(iniciaEm: string, offsetMin: number): string {
  const [data, tempo = "00:00:00"] = iniciaEm.split(" ");
  const [a, m, d] = data!.split("-").map(Number);
  const [h, min, s = 0] = tempo.split(":").map(Number);
  const base = Date.UTC(a!, m! - 1, d!, h!, min!, s) - offsetMin * 60_000;
  const dt = new Date(base);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())} ${p(dt.getUTCHours())}:${p(dt.getUTCMinutes())}:${p(dt.getUTCSeconds())}`;
}

/**
 * Decide se agenda o lembrete e com quanto delay. Se o EVENTO já passou, não
 * agenda; se só a janela do lembrete passou (evento ainda no futuro), dispara já.
 * Recebe ms (o chamador parseia o wall-clock no fuso local do processo).
 */
export function janelaDeDisparo(
  iniciaEmMs: number,
  lembrarEmMs: number,
  agoraMs: number,
): { enfileirar: boolean; delayMs: number } {
  if (iniciaEmMs <= agoraMs) return { enfileirar: false, delayMs: 0 };
  return { enfileirar: true, delayMs: Math.max(0, lembrarEmMs - agoraMs) };
}

/** Fuso de negócio: America/Sao_Paulo = UTC-3 (sem horário de verão desde 2019). */
const FUSO_NEGOCIO_MIN = 180;

/**
 * Instante ABSOLUTO (epoch ms) do wall-clock "YYYY-MM-DD HH:MM:SS", ancorado no
 * FUSO DE NEGÓCIO (UTC-3) — NÃO no fuso do processo. Sem isto, num container UTC
 * (HML/PRD) a decisão passado/futuro e o delay errariam pelo offset do fuso.
 */
export function wallClockParaMs(iniciaEm: string): number {
  const [data, tempo = "00:00:00"] = iniciaEm.split(" ");
  const [a, m, d] = data!.split("-").map(Number);
  const [h, min, s = 0] = tempo.split(":").map(Number);
  return Date.UTC(a!, m! - 1, d!, h!, min!, s) + FUSO_NEGOCIO_MIN * 60_000;
}

export interface PlanoLembrete {
  /** Colunas estruturadas a persistir em contas_agenda. */
  colunas: {
    lembrete_offset_min: number | null;
    lembrete_whatsapp: boolean;
    lembrete_sistema: boolean;
    lembrar_em: string | null;
    lembrete_status: string;
  };
  enfileirar: boolean;
  delayMs: number;
}

/**
 * DECISÃO ÚNICA do lembrete (pura): a partir do horário, do offset, dos canais e
 * de haver conversa (telefone), diz o que PERSISTIR e se ENFILEIRA.
 *   - sem offset ou sem WhatsApp  → nada a agendar (status "nenhum")
 *   - WhatsApp mas sem conversa   → sem telefone p/ entregar (status "sem_destino")
 *   - evento já passou            → não enfileira (status "nenhum")
 *   - ok                          → status "pendente" + enfileira com delay
 * (MVP: só o canal WhatsApp entrega; "sistema" é persistido mas ainda não dispara.)
 */
export function planejarLembrete(opts: {
  iniciaEm: string;
  offsetMin: number | null;
  whatsapp: boolean;
  sistema: boolean;
  temConversa: boolean;
  agoraMs: number;
}): PlanoLembrete {
  const base = {
    lembrete_offset_min: opts.offsetMin,
    lembrete_whatsapp: opts.whatsapp,
    lembrete_sistema: opts.sistema,
  };

  if (opts.offsetMin == null || !opts.whatsapp) {
    return { colunas: { ...base, lembrar_em: null, lembrete_status: "nenhum" }, enfileirar: false, delayMs: 0 };
  }

  const lembrarEm = calcularLembrarEm(opts.iniciaEm, opts.offsetMin);

  if (!opts.temConversa) {
    return { colunas: { ...base, lembrar_em: lembrarEm, lembrete_status: "sem_destino" }, enfileirar: false, delayMs: 0 };
  }

  const janela = janelaDeDisparo(wallClockParaMs(opts.iniciaEm), wallClockParaMs(lembrarEm), opts.agoraMs);
  if (!janela.enfileirar) {
    return { colunas: { ...base, lembrar_em: lembrarEm, lembrete_status: "nenhum" }, enfileirar: false, delayMs: 0 };
  }

  return {
    colunas: { ...base, lembrar_em: lembrarEm, lembrete_status: "pendente" },
    enfileirar: true,
    delayMs: janela.delayMs,
  };
}
