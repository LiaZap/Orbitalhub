"use server";

import { revalidatePath } from "next/cache";
import { sql } from "drizzle-orm";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import { contasTrilhasProgresso } from "@/lib/db/schema/academy";
import { contaAtualId } from "@/lib/auth/sessao";
import { dataPorExtenso, trilhasDaConta } from "@/lib/mocks/academy";

/** Ids válidos do catálogo (estáveis, independem do nome da conta). */
const TRILHAS_VALIDAS = new Set(trilhasDaConta("").map((t) => t.id));

const SISTEMA = "00000000-0000-0000-0000-000000000000";

export interface RespostaConclusao {
  ok: boolean;
  concluidaEm?: string;
  aviso?: string;
}

/**
 * Conclui a trilha (fim do quiz): progresso=100 e carimba a data do certificado.
 * RBAC: academy:ver (os 3 papéis do portal; concluir o próprio treino é parte do
 * "ver"). Tenant obrigatório. A data usa COALESCE: um certificado já emitido NÃO
 * muda de data ao reconcluir (idempotente e à prova de corrida).
 */
export async function concluirTrilhaAction(trilhaId: string): Promise<RespostaConclusao> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "academy:ver")) {
    return { ok: false, aviso: "Você não tem acesso à Academy." };
  }
  // Só trilhas REAIS do catálogo podem ser concluídas (evita linha órfã via upsert).
  if (typeof trilhaId !== "string" || !TRILHAS_VALIDAS.has(trilhaId)) {
    return { ok: false, aviso: "Trilha inválida." };
  }

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const hoje = dataPorExtenso(new Date());
  // UPSERT: a leitura trata "sem linha de progresso" como estado normal (fallback
  // pro catálogo), então a escrita também precisa criá-la — senão concluir uma
  // trilha ainda não semeada perderia a conclusão. COALESCE mantém a data de um
  // certificado já emitido (idempotente/à prova de corrida). is_deleted/deleted_at
  // no DO UPDATE revivem uma linha soft-deleted (o unique é só conta_id+trilha).
  const r = await db
    .insert(contasTrilhasProgresso)
    .values({
      conta_id: contaId,
      trilha: trilhaId,
      progresso: 100,
      concluida_em: hoje,
      modified_by: SISTEMA,
    })
    .onConflictDoUpdate({
      target: [contasTrilhasProgresso.conta_id, contasTrilhasProgresso.trilha],
      set: {
        progresso: 100,
        concluida_em: sql`COALESCE(${contasTrilhasProgresso.concluida_em}, ${hoje})`,
        is_deleted: false,
        deleted_at: null,
        updated_at: new Date(),
        modified_by: SISTEMA,
      },
    })
    .returning({ concluidaEm: contasTrilhasProgresso.concluida_em });

  revalidatePath("/academy");
  return { ok: true, concluidaEm: r[0]?.concluidaEm ?? hoje };
}
