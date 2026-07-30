import "server-only";

import type { CanalConversa } from "@/lib/db/schema/conversas";
import { configMetaDoEnv, enviarMeta } from "@/lib/integracoes/meta";
import { configUazapiDoEnv, enviarTexto, type ResultadoEnvio } from "@/lib/integracoes/uazapi";

/**
 * Despacho da mensagem da loja pelo provedor CERTO de cada canal:
 *   whatsapp             -> Uazapi (send/text)
 *   instagram | facebook -> Meta Send API
 *
 * Cada provedor degrada gracioso (sem instância/token -> `enviado:false`), então
 * a mensagem é sempre persistida no inbox mesmo sem despacho.
 */
export function despacharMensagem(
  canal: CanalConversa,
  destinatario: string,
  texto: string,
): Promise<ResultadoEnvio> {
  if (canal === "whatsapp") {
    return enviarTexto(configUazapiDoEnv(), destinatario, texto);
  }
  return enviarMeta(configMetaDoEnv(), canal, destinatario, texto);
}
