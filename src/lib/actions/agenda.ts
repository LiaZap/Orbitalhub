"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import { contasAgenda } from "@/lib/db/schema/agenda";
import { contaAtualId } from "@/lib/auth/sessao";
import { agendarLembrete } from "@/lib/queues/lembretes";
import { planejarLembrete } from "@/lib/queues/calculo-lembrete";
import {
  cabeNaGrade,
  DIAS_DA_SEMANA,
  HOJE_DIA_DO_MES,
  horaTexto,
  type Compromisso,
} from "@/lib/mocks/agenda";

/** Autor das escritas até o login real trazer o user id. */
const SISTEMA = "00000000-0000-0000-0000-000000000000";

/** Lembrete estruturado que o cliente envia junto do compromisso. */
export interface LembreteInput {
  /** Antecedência em minutos (1440/60/15). NULL = sem lembrete. */
  offsetMin: number | null;
  whatsapp: boolean;
  sistema: boolean;
}

export interface RespostaAgenda {
  ok: boolean;
  aviso?: string;
}

/**
 * Cria um compromisso na Agenda (persistido). Ordem NÃO negociável:
 *   1. sessão + permissão (agenda:criar)
 *   2. tenant da sessão
 *   3. RE-VALIDA no boundary (o cliente já validou, mas nunca confiamos nele):
 *      dia dentro da semana exibida + o bloco inteiro cabe na grade (8h–19h)
 *   4. persiste com `inicia_em` estruturado (wall-clock, sem fuso)
 *
 * Recebe o `Compromisso` já montado pelo cliente para o otimista bater com o
 * persistido (o rótulo `pessoa`/`lembrete` derivam do "VER COMO" em runtime).
 */
export async function criarCompromissoAction(
  c: Compromisso,
  lembrete?: LembreteInput,
): Promise<RespostaAgenda> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "agenda:criar")) {
    return { ok: false, aviso: "Você não pode criar compromissos." };
  }

  const titulo = c.titulo.trim();
  if (!titulo) return { ok: false, aviso: "Escreva um título para o compromisso." };
  if (c.dia < 0 || c.dia >= DIAS_DA_SEMANA.length || !cabeNaGrade(c.inicio, c.duracao)) {
    return { ok: false, aviso: "Horário fora da semana exibida (8h–19h)." };
  }

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  // dia (índice) -> dia do mês da semana exibida: 0→13 … 6→19.
  const diaDoMes = String(HOJE_DIA_DO_MES + c.dia).padStart(2, "0");
  const iniciaEm = `2026-07-${diaDoMes} ${horaTexto(c.inicio)}:00`;

  // Compromisso da Agenda pura NÃO tem conversa → sem telefone p/ WhatsApp.
  const plano = planejarLembrete({
    iniciaEm,
    offsetMin: lembrete?.offsetMin ?? null,
    whatsapp: lembrete?.whatsapp ?? false,
    sistema: lembrete?.sistema ?? false,
    temConversa: false,
    agoraMs: Date.now(),
  });

  const [nova] = await db
    .insert(contasAgenda)
    .values({
      conta_id: contaId,
      titulo,
      inicia_em: iniciaEm,
      duracao_min: Math.round(c.duracao * 60),
      tipo: c.tipo,
      pessoa: c.pessoa,
      lembrete: c.lembrete,
      local: c.local ?? null,
      ...plano.colunas,
      modified_by: SISTEMA,
    })
    .returning({ id: contasAgenda.id });

  // (Agenda pura não enfileira hoje — sem destino; mantém `plano` p/ quando houver.)
  if (plano.enfileirar && nova) {
    try {
      const jobId = await agendarLembrete({ alvo: "agenda", id: nova.id, contaId }, plano.delayMs);
      await db.update(contasAgenda).set({ lembrete_job_id: jobId }).where(eq(contasAgenda.id, nova.id));
    } catch {
      // Redis fora do ar não derruba a criação — mas não deixa 'pendente' sem job.
      await db
        .update(contasAgenda)
        .set({ lembrete_status: "erro" })
        .where(eq(contasAgenda.id, nova.id))
        .catch(() => {});
    }
  }

  revalidatePath("/agenda");
  return { ok: true };
}
