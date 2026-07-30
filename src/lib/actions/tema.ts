"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import { contasTema } from "@/lib/db/schema/tema";
import { contaAtualId } from "@/lib/auth/sessao";
import { lerTema } from "@/lib/db/queries/tema";
import { acentoAceito, normalizarAcento, sidebarValido } from "@/lib/tema/paletas";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

/** Logo white-label: só imagem, base64, com teto de tamanho (defesa; o cliente já limita). */
const LOGO_MAX_CHARS = 400_000; // ~280 KB de imagem em base64
const LOGO_RE = /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$/;

export interface RespTema {
  ok: boolean;
  aviso?: string;
  /** Tema efetivo resultante (o seletor re-sincroniza a UI após um reset). */
  acento?: string;
  sidebar?: string;
}

/** Aplica o tema a todo o portal na próxima renderização (layout compartilhado). */
function revalidarPortal() {
  revalidatePath("/", "layout");
}

/**
 * O DONO sobrescreve o tema da própria conta (camada `*_dono`). RBAC:
 * configuracoes:editar (só o Dono no portal). Acento = preset OU cor livre
 * (hex validado no boundary); fundo da sidebar continua na whitelist curada.
 */
export async function salvarTemaDonoAction(acento: string, sidebar: string): Promise<RespTema> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "configuracoes:editar")) {
    return { ok: false, aviso: "Você não pode personalizar a aparência." };
  }
  if (!acentoAceito(acento) || !sidebarValido(sidebar)) return { ok: false, aviso: "Tema inválido." };

  // Cor livre é escurecida ao teto: o Dono nunca deixa o acento claro/ilegível.
  const acentoFinal = normalizarAcento(acento);

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  await db
    .insert(contasTema)
    .values({ conta_id: contaId, acento_dono: acentoFinal, sidebar_dono: sidebar, modified_by: SISTEMA })
    .onConflictDoUpdate({
      target: contasTema.conta_id,
      set: { acento_dono: acentoFinal, sidebar_dono: sidebar, is_deleted: false, deleted_at: null, updated_at: new Date(), modified_by: SISTEMA },
    });
  revalidarPortal();
  return { ok: true, acento: acentoFinal };
}

/** O Dono volta ao padrão da agência (limpa o override). */
export async function resetarTemaDonoAction(): Promise<RespTema> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "configuracoes:editar")) {
    return { ok: false, aviso: "Você não pode personalizar a aparência." };
  }
  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  await db
    .update(contasTema)
    .set({ acento_dono: null, sidebar_dono: null, updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(contasTema.conta_id, contaId), eq(contasTema.is_deleted, false)));
  revalidarPortal();
  const efetivo = await lerTema(contaId); // agora = padrão da agência
  return { ok: true, acento: efetivo.acento, sidebar: efetivo.sidebar };
}

/**
 * Sobe a logo da empresa (white-label). Aceita só imagem em data URI (png/jpg/
 * webp/svg), com teto de tamanho. SVG é servido via <img> (contexto sem script).
 * RBAC: configuracoes:editar (Dono).
 */
export async function salvarLogoAction(dataUri: string): Promise<RespTema> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "configuracoes:editar")) {
    return { ok: false, aviso: "Você não pode alterar a marca." };
  }
  if (typeof dataUri !== "string" || dataUri.length > LOGO_MAX_CHARS || !LOGO_RE.test(dataUri)) {
    return { ok: false, aviso: "Envie um PNG, JPG, WEBP ou SVG de até 256 KB." };
  }

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  await db
    .insert(contasTema)
    .values({ conta_id: contaId, logo: dataUri, modified_by: SISTEMA })
    .onConflictDoUpdate({
      target: contasTema.conta_id,
      set: { logo: dataUri, is_deleted: false, deleted_at: null, updated_at: new Date(), modified_by: SISTEMA },
    });
  revalidarPortal();
  return { ok: true };
}

/** Remove a logo — volta ao monograma da conta. */
export async function removerLogoAction(): Promise<RespTema> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "configuracoes:editar")) {
    return { ok: false, aviso: "Você não pode alterar a marca." };
  }
  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  await db
    .update(contasTema)
    .set({ logo: null, updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(contasTema.conta_id, contaId), eq(contasTema.is_deleted, false)));
  revalidarPortal();
  return { ok: true };
}

/*
 * A camada da AGÊNCIA (`*_agencia`) segue como o padrão-base da conta (fallback
 * do `lerTema`), mas NÃO é editável pelo portal — o portal é da empresa do Dono.
 * Um editor da agência, se voltar, mora na Central Orbital.
 */
