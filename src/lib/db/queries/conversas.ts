import "server-only";

import { and, asc, desc, eq, isNotNull } from "drizzle-orm";

import { db } from "@/lib/db";
import { contas } from "@/lib/db/schema/contas";
import { contasConversas } from "@/lib/db/schema/conversas";
import { contasConversasMensagens } from "@/lib/db/schema/mensagens";
import { contasAgenda } from "@/lib/db/schema/agenda";
import { corDoContato, iniciaisDoNome, rotuloHora } from "@/lib/inbox/formato";
import type {
  AutorMensagem,
  CanalConversa,
  Conversa,
  EtiquetaConversa,
  Mensagem,
  StatusConversa,
} from "@/lib/mocks/conversas";

/**
 * Leitura do inbox a partir do BANCO (não mais dos mocks). Toda query filtra
 * `is_deleted = false` E o tenant (`conta_id`) — vazamento entre contas é o pior
 * bug possível. Mapeia a linha do banco para o shape que a UI já usa.
 */

/**
 * Atendentes com id fixo — casa com o seed (scripts/seed-conversas.mjs).
 * Inclui Dono e Gestor: qualquer persona pode assumir uma conversa.
 */
export const ATENDENTES_DB: readonly { id: string; nome: string }[] = [
  { id: "11111111-1111-1111-1111-111111111111", nome: "Maria Santos" },
  { id: "22222222-2222-2222-2222-222222222222", nome: "João Pereira" },
  { id: "33333333-3333-3333-3333-333333333333", nome: "Ana Lima" },
  { id: "44444444-4444-4444-4444-444444444444", nome: "João Melo" },
  { id: "55555555-5555-5555-5555-555555555555", nome: "Paula Merlos" },
];
const NOME_POR_ID = new Map(ATENDENTES_DB.map((a) => [a.id, a.nome]));
const ID_POR_NOME = new Map(ATENDENTES_DB.map((a) => [a.nome, a.id]));

/** uuid do atendente pelo nome (para a action de atribuir). `null` se desconhecido. */
export function idDoAtendente(nome: string): string | null {
  return ID_POR_NOME.get(nome) ?? null;
}

/** Resolve o id da conta pelo slug do tenant (default: merlos). */
export async function contaIdPorSlug(slug: string): Promise<string | null> {
  const [c] = await db
    .select({ id: contas.id })
    .from(contas)
    .where(and(eq(contas.slug, slug), eq(contas.is_deleted, false)))
    .limit(1);
  return c?.id ?? null;
}

/**
 * Rótulo do compromisso por conversa, vindo de `contas_agenda` (não mais do texto
 * na conversa): "Título · DD/MM HH:MM". Ordena por created_at ASC para o ÚLTIMO
 * agendado prevalecer (a ficha mostra o mais recente).
 */
async function compromissoLabelPorConversa(contaId: string): Promise<Record<string, string>> {
  const ags = await db
    .select()
    .from(contasAgenda)
    .where(
      and(
        eq(contasAgenda.conta_id, contaId),
        eq(contasAgenda.is_deleted, false),
        isNotNull(contasAgenda.conversa_id),
      ),
    )
    .orderBy(asc(contasAgenda.created_at));

  const mapa: Record<string, string> = {};
  for (const a of ags) {
    if (!a.conversa_id) continue;
    const [data, tempo] = a.inicia_em.split(" ");
    mapa[a.conversa_id] = `${a.titulo} · ${data!.slice(8, 10)}/${data!.slice(5, 7)} ${tempo!.slice(0, 5)}`;
  }
  return mapa;
}

/** Todas as conversas visíveis do tenant (o recorte por papel roda na UI). */
export async function listarConversas(contaId: string): Promise<Conversa[]> {
  const [linhas, compromissos] = await Promise.all([
    db
      .select()
      .from(contasConversas)
      .where(and(eq(contasConversas.conta_id, contaId), eq(contasConversas.is_deleted, false)))
      .orderBy(desc(contasConversas.updated_at)),
    compromissoLabelPorConversa(contaId),
  ]);

  return linhas.map((l) => ({
    id: l.id,
    canal: l.canal as CanalConversa,
    nome: l.contato_nome,
    iniciais: iniciaisDoNome(l.contato_nome),
    cor: corDoContato(l.contato_identificador),
    previa: "",
    hora: rotuloHora(l.updated_at),
    naoLidas: Number(l.nao_lidas) || 0,
    etiqueta: (l.etiqueta as EtiquetaConversa) ?? "Lead novo",
    atribuidaA: l.atribuida_a ? (NOME_POR_ID.get(l.atribuida_a) ?? null) : null,
    status: (l.status.charAt(0).toUpperCase() + l.status.slice(1)) as StatusConversa,
    telefone: l.contato_identificador,
    pedidos: [],
    compromisso: compromissos[l.id] ?? null,
  }));
}

/** Anotações da ficha, por conversa (só as que têm nota). */
export async function anotacoesPorConversa(contaId: string): Promise<Record<string, string>> {
  const linhas = await db
    .select({ id: contasConversas.id, anotacao: contasConversas.anotacao })
    .from(contasConversas)
    .where(and(eq(contasConversas.conta_id, contaId), eq(contasConversas.is_deleted, false)));

  const mapa: Record<string, string> = {};
  for (const l of linhas) if (l.anotacao) mapa[l.id] = l.anotacao;
  return mapa;
}

/** Mensagens por conversa (chaveadas pelo id da conversa), do tenant. */
export async function mensagensPorConversa(
  contaId: string,
): Promise<Record<string, Mensagem[]>> {
  const linhas = await db
    .select()
    .from(contasConversasMensagens)
    .where(
      and(eq(contasConversasMensagens.conta_id, contaId), eq(contasConversasMensagens.is_deleted, false)),
    )
    .orderBy(asc(contasConversasMensagens.created_at));

  const mapa: Record<string, Mensagem[]> = {};
  let n = 0;
  for (const l of linhas) {
    (mapa[l.conversa_id] ??= []).push({
      id: n++,
      autor: l.autor as AutorMensagem,
      texto: l.texto,
      hora: rotuloHora(l.created_at),
    });
  }
  return mapa;
}

/** Prévia = texto da última mensagem de cada conversa (para a lista). */
export function aplicarPrevias(
  conversas: Conversa[],
  mensagens: Record<string, Mensagem[]>,
): Conversa[] {
  return conversas.map((c) => {
    const ms = mensagens[c.id];
    const ultima = ms?.at(-1);
    return ultima ? { ...c, previa: ultima.texto } : c;
  });
}
