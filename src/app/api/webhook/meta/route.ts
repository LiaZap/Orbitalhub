import { NextResponse, type NextRequest } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { and, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contas } from "@/lib/db/schema/contas";
import { registrarMensagemRecebida } from "@/lib/inbox/receber";
import {
  configMetaDoEnv,
  extrairMensagensMeta,
  nomeDoContatoMeta,
  resolverNomeMeta,
  webhookMetaSchema,
} from "@/lib/integracoes/meta";

export const runtime = "nodejs";

/**
 * Verificação do webhook (Meta faz um GET ao cadastrar): devolve o `hub.challenge`
 * quando o `hub.verify_token` bate com META_VERIFY_TOKEN.
 */
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const esperado = process.env.META_VERIFY_TOKEN;
  if (p.get("hub.mode") === "subscribe" && esperado && p.get("hub.verify_token") === esperado) {
    return new Response(p.get("hub.challenge") ?? "", { status: 200 });
  }
  return new Response("verificação falhou", { status: 403 });
}

/** Confere a assinatura X-Hub-Signature-256 (HMAC-SHA256 do corpo com o app secret). */
function assinaturaValida(corpoRaw: string, header: string | null, appSecret: string): boolean {
  if (!header?.startsWith("sha256=")) return false;
  const esperado = "sha256=" + createHmac("sha256", appSecret).update(corpoRaw).digest("hex");
  const a = Buffer.from(header);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Webhook do Meta — recebe DMs de Instagram e Facebook Messenger e persiste no
 * inbox (mesmo helper do WhatsApp). Segurança: em produção, assinatura
 * X-Hub-Signature-256 (META_APP_SECRET); em dev, `?secret=` (META_WEBHOOK_SECRET).
 */
export async function POST(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const corpoRaw = await req.text();

  // 1. autenticidade
  const appSecret = process.env.META_APP_SECRET;
  if (appSecret) {
    if (!assinaturaValida(corpoRaw, req.headers.get("x-hub-signature-256"), appSecret)) {
      return NextResponse.json({ erro: "assinatura inválida" }, { status: 401 });
    }
  } else {
    const secretDev = process.env.META_WEBHOOK_SECRET;
    if (!secretDev || params.get("secret") !== secretDev) {
      return NextResponse.json({ erro: "secret inválido" }, { status: 401 });
    }
  }

  // 2. tenant (no real, mapeado pelo id da página/conta IG)
  const slug = params.get("conta")?.trim();
  if (!slug) return NextResponse.json({ erro: "conta ausente" }, { status: 400 });

  // 3. payload
  let corpo: unknown;
  try {
    corpo = JSON.parse(corpoRaw);
  } catch {
    return NextResponse.json({ erro: "json inválido" }, { status: 400 });
  }
  const parsed = webhookMetaSchema.safeParse(corpo);
  if (!parsed.success) return NextResponse.json({ erro: "payload inválido" }, { status: 400 });

  const mensagens = extrairMensagensMeta(parsed.data);
  if (mensagens.length === 0) return NextResponse.json({ ignorado: true });

  // 4. conta (multi-tenant)
  const [conta] = await db
    .select({ id: contas.id })
    .from(contas)
    .where(and(eq(contas.slug, slug), eq(contas.is_deleted, false)))
    .limit(1);
  if (!conta) return NextResponse.json({ erro: "conta não encontrada" }, { status: 404 });

  // 5. persiste cada mensagem + realtime. O nome real (Graph API) só é buscado
  //    quando a conversa é NOVA — o resolver roda dentro de registrarMensagemRecebida.
  const config = configMetaDoEnv();
  for (const m of mensagens) {
    await registrarMensagemRecebida(conta.id, {
      canal: m.canal,
      identificador: m.remetenteId,
      nome: nomeDoContatoMeta(m.canal, m.remetenteId),
      resolverNome: () => resolverNomeMeta(config, m.canal, m.remetenteId),
      texto: m.texto,
      provedorMsgId: m.provedorMsgId,
    });
  }

  return NextResponse.json({ ok: true, processadas: mensagens.length });
}
