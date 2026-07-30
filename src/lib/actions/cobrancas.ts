"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import { contasCobrancas } from "@/lib/db/schema/cobrancas";
import { contaAtualId } from "@/lib/auth/sessao";
import { agendarLembrete } from "@/lib/queues/lembretes";
import { planejarLembrete } from "@/lib/queues/calculo-lembrete";
import { dataValida, type NovaCobranca } from "@/lib/mocks/cobrancas";

/** Autor das escritas até o login real trazer o user id. */
const SISTEMA = "00000000-0000-0000-0000-000000000000";

/**
 * Telefone livre do formulário -> dígitos + DDI, no MESMO formato que a Uazapi
 * espera e que a Agenda já entrega (o webhook grava só dígitos com DDI). Sem isto,
 * "(11) 98888-7777" ia cru para o campo `number` e o lembrete cairia na DLQ.
 * ponytail: heurística de DDI (>=12 díg = já tem 55); um campo de DDI explícito
 *   seria mais robusto se surgirem números internacionais.
 */
function normalizarTelefone(bruto: string): string | null {
  const digitos = bruto.replace(/\D/g, "");
  if (!digitos) return null;
  return digitos.length >= 12 ? digitos : `55${digitos}`;
}

/**
 * Validação de TIPO no boundary: Server Action recebe payload arbitrário do
 * cliente e os tipos TS são apagados em runtime — sem isto, `dados.cliente.trim()`
 * num payload malformado estoura 500 em vez de retornar `{ ok:false }`.
 */
const entradaSchema = z.object({
  cliente: z.string(),
  telefone: z.string(),
  descricao: z.string(),
  valor: z.number(),
  vencimento: z.string(),
  tipo: z.enum(["Único", "Recorrente"]),
  forma: z.enum(["PIX", "Boleto", "Cartão"]),
  lembrete: z.boolean(),
});

export interface RespostaCobranca {
  ok: boolean;
  /** Número autoritativo gerado no servidor (para o otimista sincronizar). */
  numero?: string;
  aviso?: string;
}

/**
 * Cria e "envia" uma cobrança (persistida). Ordem NÃO negociável:
 *   1. sessão + permissão (cobrancas:criar) — só o Dono
 *   2. tenant da sessão
 *   3. re-valida no boundary (cliente, valor > 0, vencimento dd/mm/aaaa válido)
 *   4. gera o número da série no servidor e persiste (unique conta_id+numero)
 * Nasce "Enviado". O disparo real do lembrete de vencimento reusa a fila (depois).
 */
export async function criarCobrancaAction(dados: NovaCobranca): Promise<RespostaCobranca> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "cobrancas:criar")) {
    return { ok: false, aviso: "Você não pode criar cobranças." };
  }

  // Boundary: valida TIPO antes de tocar nos campos (payload é arbitrário).
  const parsed = entradaSchema.safeParse(dados);
  if (!parsed.success) return { ok: false, aviso: "Dados inválidos." };
  const d = parsed.data;

  const cliente = d.cliente.trim();
  if (!cliente) return { ok: false, aviso: "Informe o cliente." };
  if (!(d.valor > 0)) return { ok: false, aviso: "Informe um valor maior que zero." };
  if (!dataValida(d.vencimento)) return { ok: false, aviso: "Vencimento inválido (dd/mm/aaaa)." };

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  // Próximo número da série (ORC-NNN) no servidor — autoritativo.
  const existentes = await db
    .select({ numero: contasCobrancas.numero })
    .from(contasCobrancas)
    .where(and(eq(contasCobrancas.conta_id, contaId), eq(contasCobrancas.is_deleted, false)));
  const maior = existentes.reduce((max, l) => {
    const n = Number(l.numero.replace(/\D/g, ""));
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 0);
  const numero = `ORC-${String(maior + 1).padStart(3, "0")}`;

  // dd/mm/aaaa -> ISO (a coluna é date).
  const [dia, mes, ano] = d.vencimento.trim().split("/");
  const vencimentoIso = `${ano}-${mes}-${dia}`;
  const telefone = normalizarTelefone(d.telefone);

  // Lembrete de vencimento: 1 dia antes (1440 min) às 09:00. Só entrega se marcado
  // E houver telefone. Reusa a MESMA decisão pura da Agenda (evento = vencimento).
  const plano = planejarLembrete({
    iniciaEm: `${vencimentoIso} 09:00:00`,
    offsetMin: d.lembrete ? 1440 : null,
    whatsapp: d.lembrete,
    sistema: false,
    temConversa: !!telefone, // "tem destino" = tem telefone
    agoraMs: Date.now(),
  });

  let nova: { id: string } | undefined;
  try {
    [nova] = await db
      .insert(contasCobrancas)
      .values({
        conta_id: contaId,
        numero,
        cliente,
        telefone,
        descricao: d.descricao.trim() || "—",
        tipo: d.tipo,
        forma: d.forma,
        valor_centavos: Math.round(d.valor * 100),
        vencimento: vencimentoIso,
        status: "Enviado",
        lembrete_whatsapp: d.lembrete,
        lembrar_em: plano.colunas.lembrar_em,
        lembrete_status: plano.colunas.lembrete_status,
        modified_by: SISTEMA,
      })
      .returning({ id: contasCobrancas.id });
  } catch {
    // Corrida no número da série (unique conta_id+numero) — peça para repetir.
    return { ok: false, aviso: "Número de documento em conflito. Tente de novo." };
  }

  if (plano.enfileirar && nova) {
    try {
      const jobId = await agendarLembrete({ alvo: "cobranca", id: nova.id, contaId }, plano.delayMs);
      await db.update(contasCobrancas).set({ lembrete_job_id: jobId }).where(eq(contasCobrancas.id, nova.id));
    } catch {
      // Redis fora não derruba a criação — mas não deixa 'pendente' sem job.
      await db
        .update(contasCobrancas)
        .set({ lembrete_status: "erro" })
        .where(eq(contasCobrancas.id, nova.id))
        .catch(() => {});
    }
  }

  revalidatePath("/cobrancas");
  return { ok: true, numero };
}
