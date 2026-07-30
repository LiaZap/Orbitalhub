import "server-only";

import { EventEmitter } from "node:events";

import type { EventoInbox } from "@/lib/inbox/eventos";

/**
 * Pub/sub em processo para o realtime do inbox (padrão do MotorEasy). Pinado no
 * globalThis para sobreviver ao hot-reload do Next em dev — sem isso, cada
 * recompilação criaria um bus novo e a rota SSE perderia os assinantes.
 *
 * Em produção multi-instância isto vira Redis pub/sub; a assinatura não muda.
 */
const CANAL = "inbox";

const g = globalThis as unknown as { __orbitalBus?: EventEmitter };
export const bus: EventEmitter = g.__orbitalBus ?? (g.__orbitalBus = new EventEmitter());
bus.setMaxListeners(0); // muitas conexões SSE simultâneas

export function publicarInbox(evento: EventoInbox): void {
  bus.emit(CANAL, evento);
}

export function assinarInbox(handler: (ev: EventoInbox) => void): () => void {
  bus.on(CANAL, handler);
  return () => bus.off(CANAL, handler);
}
