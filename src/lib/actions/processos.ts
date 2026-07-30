"use server";

import { revalidatePath } from "next/cache";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import { contasTarefas, contasTickets } from "@/lib/db/schema/processos";
import { contaAtualId } from "@/lib/auth/sessao";
import { criarTicket, type NovaSolicitacao, type Ticket } from "@/lib/mocks/processos";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

export interface RespostaProcessos {
  ok: boolean;
  aviso?: string;
}

/** Conclui/reabre uma tarefa (toggle), persistido. RBAC processos:editar + tenant. */
export async function alternarTarefaAction(
  chave: string,
  concluida: boolean,
): Promise<RespostaProcessos> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "processos:editar")) {
    return { ok: false, aviso: "Você não pode alterar tarefas." };
  }
  if (typeof chave !== "string" || !chave.trim() || typeof concluida !== "boolean") {
    return { ok: false, aviso: "Dados inválidos." };
  }

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const r = await db
    .update(contasTarefas)
    .set({ concluida, updated_at: new Date(), modified_by: SISTEMA })
    .where(
      and(
        eq(contasTarefas.conta_id, contaId),
        eq(contasTarefas.chave, chave),
        eq(contasTarefas.is_deleted, false),
      ),
    )
    .returning({ id: contasTarefas.id });

  if (r.length === 0) return { ok: false, aviso: "Tarefa não encontrada." };
  revalidatePath("/processos");
  return { ok: true };
}

const novaSolicitacaoSchema = z.object({
  tipo: z.enum(["Novo criativo", "Alteração no site", "Outro"]),
  descricao: z.string(),
  anexo: z.string().optional(),
});

export interface RespostaTicket {
  ok: boolean;
  ticket?: Ticket;
  aviso?: string;
}

/** Abre um chamado (Em análise), persistido. RBAC processos:criar + tenant. */
export async function criarTicketAction(dados: NovaSolicitacao): Promise<RespostaTicket> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "processos:criar")) {
    return { ok: false, aviso: "Você não pode abrir solicitações." };
  }
  const parsed = novaSolicitacaoSchema.safeParse(dados);
  if (!parsed.success) return { ok: false, aviso: "Dados inválidos." };
  const d = parsed.data;
  if (d.descricao.trim().length < 5) {
    return { ok: false, aviso: "Descreva em uma frase o que você precisa." };
  }

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  // Número sequencial por conta via read-then-write (max+1 sobre TODAS as linhas,
  // inclusive soft-deleted, que ocupam o unique conta_id+numero). Sob criação
  // concorrente do mesmo tenant dois inserts podem colidir no unique; em vez de
  // deixar a unique_violation (23505) virar 500, recomputa e tenta de novo.
  for (let tentativa = 0; tentativa < 4; tentativa++) {
    const [topo] = await db
      .select({ n: contasTickets.numero })
      .from(contasTickets)
      .where(eq(contasTickets.conta_id, contaId))
      .orderBy(desc(contasTickets.numero))
      .limit(1);
    // Reusa a montagem do título/data do mock (proximoTicket = max da lista + 1).
    const base: Ticket = { numero: topo?.n ?? 0, titulo: "", data: "", status: "Em análise" };
    const t = criarTicket(d, [base], new Date());

    try {
      await db.insert(contasTickets).values({
        conta_id: contaId,
        numero: t.numero,
        titulo: t.titulo,
        data: t.data,
        status: t.status,
        modified_by: SISTEMA,
      });
    } catch (e) {
      if ((e as { code?: string })?.code === "23505") continue; // colisão de numero: recomputa
      throw e; // qualquer outro erro é falha real de infra
    }

    revalidatePath("/processos");
    return { ok: true, ticket: t };
  }

  return { ok: false, aviso: "Muitas solicitações ao mesmo tempo. Tente de novo." };
}
