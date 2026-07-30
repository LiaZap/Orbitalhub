/**
 * Uazapi — parser do webhook de mensagens (integracao REAL, nao mock).
 *
 * Regras vindas de um projeto Uazapi em producao (docs em Segundo Celebro/MotorEasy):
 *   - eventos `messages`
 *   - ignorar `fromMe` (mensagem enviada pela propria loja)
 *   - ignorar grupos (remoteJid termina em @g.us)
 *   - texto vem de message.conversation ou message.extendedTextMessage.text
 *   - telefone = parte antes do @ do remoteJid; nome = pushName
 *
 * Validacao com Zod na FRONTEIRA (CLAUDE.md: validar input em system boundaries).
 */
import { z } from "zod";

const chaveSchema = z.object({
  remoteJid: z.string(),
  fromMe: z.boolean().optional().default(false),
  id: z.string().optional(),
});

const conteudoSchema = z
  .object({
    conversation: z.string().optional(),
    extendedTextMessage: z.object({ text: z.string().optional() }).optional(),
  })
  .partial();

export const webhookUazapiSchema = z.object({
  event: z.string().optional(),
  instance: z.string().optional(),
  data: z.object({
    key: chaveSchema,
    pushName: z.string().optional(),
    message: conteudoSchema.optional(),
  }),
});

export type WebhookUazapi = z.infer<typeof webhookUazapiSchema>;

/* ------------------------------------------------------------------ *
 * Envio (loja -> cliente). Cliente REAL da Uazapi.
 * ------------------------------------------------------------------ */

export interface ConfigUazapi {
  /** Ex.: https://sua-inst.uazapi.com */
  baseUrl: string;
  token: string;
}

export interface ResultadoEnvio {
  enviado: boolean;
  /** Id da mensagem no provedor (quando enviou). */
  provedorMsgId: string | null;
  /** Motivo em pt-BR quando NAO enviou (ex.: instancia nao configurada). */
  motivo?: string;
}

/** Lê a instância Uazapi do ambiente (por-tenant entra com o cadastro real). */
export function configUazapiDoEnv(): ConfigUazapi | null {
  const baseUrl = process.env.UAZAPI_BASE_URL?.trim();
  const token = process.env.UAZAPI_TOKEN?.trim();
  if (!baseUrl || !token) return null;
  return { baseUrl, token };
}

/**
 * Envia uma mensagem de texto pela Uazapi. Endpoint/headers no padrão da API
 * (`POST {baseUrl}/send/text`, header `token`, body `{ number, text }`).
 * Nunca lança: sem instância configurada ou falha de rede, retorna
 * `{ enviado:false, motivo }` para a mensagem ainda ser PERSISTIDA no inbox.
 */
export async function enviarTexto(
  config: ConfigUazapi | null,
  telefone: string,
  texto: string,
): Promise<ResultadoEnvio> {
  if (!config) {
    return { enviado: false, provedorMsgId: null, motivo: "Instância do WhatsApp não conectada." };
  }
  try {
    const resp = await fetch(`${config.baseUrl.replace(/\/$/, "")}/send/text`, {
      method: "POST",
      headers: { "Content-Type": "application/json", token: config.token },
      body: JSON.stringify({ number: telefone, text: texto }),
    });
    if (!resp.ok) {
      return { enviado: false, provedorMsgId: null, motivo: `Uazapi respondeu ${resp.status}.` };
    }
    const dados = (await resp.json().catch(() => ({}))) as { id?: string; messageid?: string };
    return { enviado: true, provedorMsgId: dados.id ?? dados.messageid ?? null };
  } catch {
    return { enviado: false, provedorMsgId: null, motivo: "Não foi possível falar com a Uazapi." };
  }
}

export interface MensagemRecebida {
  /** So os digitos do telefone (identificador do contato no WhatsApp). */
  telefone: string;
  nome: string;
  texto: string;
  /** Id da mensagem no provedor — para dedupe de reentrega. */
  provedorMsgId: string | null;
}

/**
 * Extrai a mensagem util do payload, ou `null` quando deve ser IGNORADA
 * (fromMe, grupo, ou sem texto). Puro e testavel — ver tests/uazapi.test.ts.
 */
export function extrairMensagemRecebida(payload: WebhookUazapi): MensagemRecebida | null {
  const { key, pushName, message } = payload.data;

  if (key.fromMe) return null;
  if (key.remoteJid.endsWith("@g.us")) return null; // grupo

  const texto = (message?.conversation ?? message?.extendedTextMessage?.text ?? "").trim();
  if (!texto) return null;

  const telefone = key.remoteJid.split("@")[0]?.replace(/\D/g, "") ?? "";
  if (!telefone) return null;

  return {
    telefone,
    nome: pushName?.trim() || telefone,
    texto,
    provedorMsgId: key.id ?? null,
  };
}
