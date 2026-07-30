import type { NextRequest } from "next/server";

import { contaAtualId } from "@/lib/auth/sessao";
import { assinarInbox } from "@/lib/realtime/bus";

/** SSE precisa do runtime Node e nunca pode ser cacheado. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Stream de eventos do inbox (SSE) ao vivo. Isolamento de tenant pela SESSÃO
 * (nunca por slug do cliente — senão daria p/ escutar outra conta). Heartbeat de
 * 30s mantém a conexão viva por proxies.
 */
export async function GET(req: NextRequest) {
  const contaId = await contaAtualId();
  if (!contaId) return new Response("não autenticado", { status: 401 });

  const enc = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const enviar = (obj: unknown) => {
        try {
          controller.enqueue(enc.encode(`data: ${JSON.stringify(obj)}\n\n`));
        } catch {
          /* stream já fechado */
        }
      };

      // Só os eventos do tenant deste assinante.
      const cancelar = assinarInbox((ev) => {
        if (ev.contaId === contaId) enviar(ev);
      });

      // Comentário SSE inicial + heartbeat periódico.
      controller.enqueue(enc.encode(": conectado\n\n"));
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(enc.encode(": hb\n\n"));
        } catch {
          /* fechado */
        }
      }, 30_000);

      req.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        cancelar();
        try {
          controller.close();
        } catch {
          /* já fechado */
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
