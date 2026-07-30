import { NextResponse, type NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contas } from "@/lib/db/schema/contas";
import { registrarMensagemRecebida } from "@/lib/inbox/receber";
import { extrairMensagemRecebida, webhookUazapiSchema } from "@/lib/integracoes/uazapi";

/** pg precisa do runtime Node (nao edge). */
export const runtime = "nodejs";

/**
 * Webhook da Uazapi — recebe as mensagens do WhatsApp e persiste no inbox.
 *
 * Fluxo (docs/regras-negocio.md + MotorEasy):
 *   1. valida o secret (`?secret=`) — fronteira de seguranca
 *   2. resolve o tenant pela conta (`?conta=<slug>`; no real, pela instancia)
 *   3. valida o payload (Zod) e extrai a mensagem (ignora fromMe/grupos)
 *   4. persiste + realtime via registrarMensagemRecebida (comum a todos os canais)
 */
export async function POST(req: NextRequest) {
  const params = req.nextUrl.searchParams;

  // 1. secret
  const secretEnv = process.env.UAZAPI_WEBHOOK_SECRET;
  if (!secretEnv || params.get("secret") !== secretEnv) {
    return NextResponse.json({ erro: "secret inválido" }, { status: 401 });
  }

  // 2. tenant
  const slug = params.get("conta")?.trim();
  if (!slug) return NextResponse.json({ erro: "conta ausente" }, { status: 400 });

  // 3. payload
  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "json inválido" }, { status: 400 });
  }
  const parsed = webhookUazapiSchema.safeParse(corpo);
  if (!parsed.success) return NextResponse.json({ erro: "payload inválido" }, { status: 400 });

  const msg = extrairMensagemRecebida(parsed.data);
  if (!msg) return NextResponse.json({ ignorado: true }); // fromMe, grupo ou sem texto

  // 4. resolve conta (multi-tenant)
  const [conta] = await db
    .select({ id: contas.id })
    .from(contas)
    .where(and(eq(contas.slug, slug), eq(contas.is_deleted, false)))
    .limit(1);
  if (!conta) return NextResponse.json({ erro: "conta não encontrada" }, { status: 404 });

  // 5. persiste + realtime (comum a WhatsApp/Instagram/Facebook)
  const { conversaId } = await registrarMensagemRecebida(conta.id, {
    canal: "whatsapp",
    identificador: msg.telefone,
    nome: msg.nome,
    texto: msg.texto,
    provedorMsgId: msg.provedorMsgId,
  });

  return NextResponse.json({ ok: true, conversa: conversaId });
}
