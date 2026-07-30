/**
 * Meta (Instagram + Facebook Messenger) — parser do webhook da Graph API.
 * Um único endpoint serve os dois: `object: "instagram"` = Instagram Direct,
 * `object: "page"` = Facebook Messenger. Mesma estrutura de `messaging`.
 *
 * Regras: ignorar `message.is_echo` (mensagem da própria página) e entradas sem
 * texto. O nome do contato NÃO vem no webhook — vem de um lookup de perfil na
 * Graph API (stub por ora). Validação Zod na fronteira.
 */
import { z } from "zod";

import type { ResultadoEnvio } from "@/lib/integracoes/uazapi";

const mensagemSchema = z.object({
  sender: z.object({ id: z.string() }),
  recipient: z.object({ id: z.string() }).optional(),
  timestamp: z.number().optional(),
  message: z
    .object({
      mid: z.string().optional(),
      text: z.string().optional(),
      is_echo: z.boolean().optional(),
    })
    .optional(),
});

export const webhookMetaSchema = z.object({
  object: z.string(),
  entry: z.array(
    z.object({
      id: z.string().optional(),
      messaging: z.array(mensagemSchema).optional(),
    }),
  ),
});

export type WebhookMeta = z.infer<typeof webhookMetaSchema>;

export interface MensagemMeta {
  canal: "instagram" | "facebook";
  remetenteId: string;
  texto: string;
  provedorMsgId: string | null;
}

/**
 * Extrai TODAS as mensagens úteis do payload (um webhook pode trazer várias).
 * Ignora echoes (mensagens da própria página) e entradas sem texto.
 */
export function extrairMensagensMeta(payload: WebhookMeta): MensagemMeta[] {
  const canal = payload.object === "instagram" ? "instagram" : "facebook";
  const saida: MensagemMeta[] = [];

  for (const entrada of payload.entry) {
    for (const m of entrada.messaging ?? []) {
      if (m.message?.is_echo) continue;
      const texto = m.message?.text?.trim();
      if (!texto) continue;
      saida.push({
        canal,
        remetenteId: m.sender.id,
        texto,
        provedorMsgId: m.message?.mid ?? null,
      });
    }
  }
  return saida;
}

/**
 * Rótulo de fallback quando não há token ou o lookup falha: canal + últimos
 * dígitos do id (ex.: "Contato Instagram ·8420").
 */
export function nomeDoContatoMeta(canal: "instagram" | "facebook", id: string): string {
  const rotulo = canal === "instagram" ? "Instagram" : "Facebook";
  return `Contato ${rotulo} ·${id.slice(-4)}`;
}

/**
 * Nome REAL do contato via Graph API (`GET /{id}?fields=name`). Instagram também
 * expõe `username`. Sem token ou em qualquer falha, cai no rótulo de fallback —
 * nunca lança (o recebimento não pode quebrar por causa do nome).
 */
export async function resolverNomeMeta(
  config: ConfigMeta | null,
  canal: "instagram" | "facebook",
  id: string,
): Promise<string> {
  if (!config) return nomeDoContatoMeta(canal, id);
  const campos = canal === "instagram" ? "name,username" : "name";
  try {
    const resp = await fetch(
      `https://graph.facebook.com/${config.versao}/${id}?fields=${campos}&access_token=${encodeURIComponent(config.pageToken)}`,
    );
    if (!resp.ok) return nomeDoContatoMeta(canal, id);
    const d = (await resp.json().catch(() => ({}))) as { name?: string; username?: string };
    return d.name || d.username || nomeDoContatoMeta(canal, id);
  } catch {
    return nomeDoContatoMeta(canal, id);
  }
}

/* ------------------------------------------------------------------ *
 * Envio (loja -> cliente) via Meta Send API — Instagram e Facebook.
 * ------------------------------------------------------------------ */

export interface ConfigMeta {
  /** Page/IG access token da conta. */
  pageToken: string;
  /** Versão da Graph API. */
  versao: string;
}

/** Lê o token da página do ambiente (por-tenant entra com o cadastro real). */
export function configMetaDoEnv(): ConfigMeta | null {
  const pageToken = process.env.META_PAGE_TOKEN?.trim();
  if (!pageToken) return null;
  return { pageToken, versao: process.env.META_API_VERSION?.trim() || "v21.0" };
}

/**
 * Envia texto pela Meta Send API (`POST /{versao}/me/messages`). Mesmo endpoint
 * para Instagram e Facebook; o Instagram exige `messaging_product: "instagram"`.
 * Nunca lança: sem token ou falha, retorna `{ enviado:false, motivo }` para a
 * mensagem ainda ser PERSISTIDA no inbox.
 */
export async function enviarMeta(
  config: ConfigMeta | null,
  canal: "instagram" | "facebook",
  destinatarioId: string,
  texto: string,
): Promise<ResultadoEnvio> {
  const rotulo = canal === "instagram" ? "Instagram" : "Facebook";
  if (!config) {
    return { enviado: false, provedorMsgId: null, motivo: `${rotulo} não conectado.` };
  }
  try {
    const resp = await fetch(
      `https://graph.facebook.com/${config.versao}/me/messages?access_token=${encodeURIComponent(config.pageToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(canal === "instagram" ? { messaging_product: "instagram" } : {}),
          recipient: { id: destinatarioId },
          messaging_type: "RESPONSE",
          message: { text: texto },
        }),
      },
    );
    if (!resp.ok) {
      return { enviado: false, provedorMsgId: null, motivo: `Meta respondeu ${resp.status}.` };
    }
    const dados = (await resp.json().catch(() => ({}))) as { message_id?: string };
    return { enviado: true, provedorMsgId: dados.message_id ?? null };
  } catch {
    return { enviado: false, provedorMsgId: null, motivo: `Não foi possível falar com o ${rotulo}.` };
  }
}
