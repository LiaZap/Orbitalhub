"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import { contasConversas, type CanalConversa } from "@/lib/db/schema/conversas";
import { contasConversasMensagens } from "@/lib/db/schema/mensagens";
import { contasAgenda } from "@/lib/db/schema/agenda";
import { idDoAtendente } from "@/lib/db/queries/conversas";
import { contaAtualId } from "@/lib/auth/sessao";
import { despacharMensagem } from "@/lib/integracoes/envio";
import { agendarLembrete } from "@/lib/queues/lembretes";
import { planejarLembrete } from "@/lib/queues/calculo-lembrete";
import {
  cabeNaGrade,
  DIAS_DA_SEMANA,
  HOJE_DIA_DO_MES,
  horaTexto,
  pessoaDaSessao,
} from "@/lib/mocks/agenda";

/** Duração padrão de um compromisso agendado do chat: 30 min (o modal não pergunta). */
const DURACAO_AGENDAR_H = 0.5;

/** Autor das escritas até o login real trazer o user id. */
const SISTEMA = "00000000-0000-0000-0000-000000000000";

export interface RespostaEnvio {
  ok: boolean;
  /** A mensagem foi DESPACHADA ao provedor do canal (além de persistida)? */
  despachada?: boolean;
  /** Erro/aviso em pt-BR (ex.: sem instância conectada). */
  aviso?: string;
}

/**
 * Envia (ou registra nota) numa conversa. Ordem NÃO negociável:
 *   1. sessão + permissão (conversas:editar)
 *   2. a conversa é do TENANT da sessão (guarda multi-tenant) e não deletada
 *   3. persiste a mensagem
 *   4. se não for nota, despacha pelo provedor do canal — WhatsApp→Uazapi,
 *      Instagram/Facebook→Meta (best-effort: persistir não depende do envio)
 */
export async function enviarMensagem(input: {
  conversaId: string;
  texto: string;
  ehNota: boolean;
}): Promise<RespostaEnvio> {
  const texto = input.texto.trim();
  if (!texto) return { ok: false, aviso: "Escreva uma mensagem." };

  const sessao = await getSessao();
  if (!temPermissao(sessao, "conversas:editar")) {
    return { ok: false, aviso: "Você não pode responder nesta conversa." };
  }

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  // A conversa PRECISA ser do tenant. Vazamento entre contas é o pior bug.
  const [conversa] = await db
    .select({
      id: contasConversas.id,
      canal: contasConversas.canal,
      destinatario: contasConversas.contato_identificador,
    })
    .from(contasConversas)
    .where(
      and(
        eq(contasConversas.id, input.conversaId),
        eq(contasConversas.conta_id, contaId),
        eq(contasConversas.is_deleted, false),
      ),
    )
    .limit(1);
  if (!conversa) return { ok: false, aviso: "Conversa não encontrada." };

  // Nota interna NÃO vai para o cliente; mensagem enviada, sim.
  let despachada = false;
  let aviso: string | undefined;
  let provedorMsgId: string | null = null;

  if (!input.ehNota) {
    const envio = await despacharMensagem(
      conversa.canal as CanalConversa,
      conversa.destinatario,
      texto,
    );
    despachada = envio.enviado;
    provedorMsgId = envio.provedorMsgId;
    if (!envio.enviado) aviso = envio.motivo;
  }

  await db.insert(contasConversasMensagens).values({
    conta_id: contaId,
    conversa_id: conversa.id,
    autor: input.ehNota ? "nota" : "enviada",
    texto,
    provedor_msg_id: provedorMsgId,
    modified_by: SISTEMA,
  });

  // Sobe a conversa na lista (ordenada por updated_at).
  await db
    .update(contasConversas)
    .set({ updated_at: new Date(), modified_by: SISTEMA })
    .where(eq(contasConversas.id, conversa.id));

  revalidatePath("/conversas");
  return { ok: true, despachada, aviso };
}

export interface RespostaAcao {
  ok: boolean;
  aviso?: string;
}

/**
 * Marca a conversa como lida — zera o contador de não lidas, PERSISTIDO. Guarda
 * conversas:ver (quem enxerga a conversa pode marcá-la lida) + tenant. NÃO sobe
 * `updated_at` (ler não reordena a lista) e NÃO revalida: a UI já zerou otimista
 * e o próximo load lê "0" direto do banco.
 */
export async function marcarComoLida(conversaId: string): Promise<RespostaAcao> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "conversas:ver")) {
    return { ok: false, aviso: "Você não pode ver esta conversa." };
  }
  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  await db
    .update(contasConversas)
    .set({ nao_lidas: "0", modified_by: SISTEMA })
    .where(
      and(
        eq(contasConversas.id, conversaId),
        eq(contasConversas.conta_id, contaId), // guarda multi-tenant
        eq(contasConversas.is_deleted, false),
      ),
    );
  return { ok: true };
}

/**
 * Atribui a conversa a um atendente (persistido). Mesmas guardas do envio:
 * sessão + permissão (conversas:editar) + tenant antes da escrita.
 */
export async function atribuirConversa(input: {
  conversaId: string;
  atendente: string;
}): Promise<RespostaAcao> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "conversas:editar")) {
    return { ok: false, aviso: "Você não pode atribuir esta conversa." };
  }

  const atendenteId = idDoAtendente(input.atendente);
  if (!atendenteId) return { ok: false, aviso: "Atendente inválido." };

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const atualizada = await db
    .update(contasConversas)
    .set({ atribuida_a: atendenteId, updated_at: new Date(), modified_by: SISTEMA })
    .where(
      and(
        eq(contasConversas.id, input.conversaId),
        eq(contasConversas.conta_id, contaId), // guarda multi-tenant
        eq(contasConversas.is_deleted, false),
      ),
    )
    .returning({ id: contasConversas.id });

  if (atualizada.length === 0) return { ok: false, aviso: "Conversa não encontrada." };

  revalidatePath("/conversas");
  return { ok: true };
}

/**
 * Atualiza um campo simples da conversa (status/anotação) com as mesmas guardas:
 * sessão + conversas:editar + tenant.
 */
async function atualizarConversa(
  conversaId: string,
  campos: Partial<{ status: string; anotacao: string }>,
): Promise<RespostaAcao> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "conversas:editar")) {
    return { ok: false, aviso: "Você não pode alterar esta conversa." };
  }
  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const r = await db
    .update(contasConversas)
    .set({ ...campos, updated_at: new Date(), modified_by: SISTEMA })
    .where(
      and(
        eq(contasConversas.id, conversaId),
        eq(contasConversas.conta_id, contaId), // guarda multi-tenant
        eq(contasConversas.is_deleted, false),
      ),
    )
    .returning({ id: contasConversas.id });

  if (r.length === 0) return { ok: false, aviso: "Conversa não encontrada." };
  revalidatePath("/conversas");
  return { ok: true };
}

/** Marca a conversa como resolvida (persistido). */
export async function resolverConversa(conversaId: string): Promise<RespostaAcao> {
  return atualizarConversa(conversaId, { status: "resolvida" });
}

/** Salva a anotação da ficha do contato (persistido). */
export async function salvarAnotacao(conversaId: string, texto: string): Promise<RespostaAcao> {
  return atualizarConversa(conversaId, { anotacao: texto });
}

/**
 * Agenda um compromisso A PARTIR do chat — grava uma linha REAL em `contas_agenda`
 * VINCULADA à conversa (`conversa_id`), que aparece também na tela de Agenda.
 * Guardas: sessão + conversas:editar + tenant + a conversa é do tenant. Re-valida
 * o horário no boundary (semana exibida + cabe na grade 8h–19h). O compromisso
 * entra na agenda de quem criou (`pessoa`), com duração padrão de 30 min.
 */
export async function agendarCompromisso(input: {
  conversaId: string;
  titulo: string;
  dia: number;
  inicio: number;
  lembrete: boolean;
}): Promise<RespostaAcao> {
  const sessao = await getSessao();
  if (!sessao || !temPermissao(sessao, "conversas:editar")) {
    return { ok: false, aviso: "Você não pode agendar nesta conversa." };
  }

  const titulo = input.titulo.trim();
  if (!titulo) return { ok: false, aviso: "Escreva um título para o compromisso." };
  if (
    input.dia < 0 ||
    input.dia >= DIAS_DA_SEMANA.length ||
    !cabeNaGrade(input.inicio, DURACAO_AGENDAR_H)
  ) {
    return { ok: false, aviso: "Horário fora da semana exibida (8h–19h)." };
  }

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  // A conversa PRECISA ser do tenant (guarda multi-tenant) e não deletada.
  const [conversa] = await db
    .select({ id: contasConversas.id })
    .from(contasConversas)
    .where(
      and(
        eq(contasConversas.id, input.conversaId),
        eq(contasConversas.conta_id, contaId),
        eq(contasConversas.is_deleted, false),
      ),
    )
    .limit(1);
  if (!conversa) return { ok: false, aviso: "Conversa não encontrada." };

  // dia (índice) -> dia do mês da semana exibida (0→13 … 6→19); wall-clock sem fuso.
  const diaDoMes = String(HOJE_DIA_DO_MES + input.dia).padStart(2, "0");
  const iniciaEm = `2026-07-${diaDoMes} ${horaTexto(input.inicio)}:00`;

  // Compromisso do chat TEM conversa → tem telefone p/ WhatsApp. Lembrete padrão
  // "1 hora antes" quando marcado (o modal só oferece o toggle).
  const plano = planejarLembrete({
    iniciaEm,
    offsetMin: input.lembrete ? 60 : null,
    whatsapp: input.lembrete,
    sistema: false,
    temConversa: true,
    agoraMs: Date.now(),
  });

  const [nova] = await db
    .insert(contasAgenda)
    .values({
      conta_id: contaId,
      conversa_id: conversa.id,
      titulo,
      inicia_em: iniciaEm,
      duracao_min: Math.round(DURACAO_AGENDAR_H * 60),
      tipo: "follow",
      pessoa: pessoaDaSessao(sessao.usuario.iniciais, sessao.usuario.nome),
      lembrete: input.lembrete ? "1 hora antes · WhatsApp" : "",
      ...plano.colunas,
      modified_by: SISTEMA,
    })
    .returning({ id: contasAgenda.id });

  if (plano.enfileirar && nova) {
    try {
      const jobId = await agendarLembrete({ alvo: "agenda", id: nova.id, contaId }, plano.delayMs);
      await db.update(contasAgenda).set({ lembrete_job_id: jobId }).where(eq(contasAgenda.id, nova.id));
    } catch {
      // Redis fora do ar não derruba a criação — mas o status não pode mentir
      // 'pendente' sem job por trás: rebaixa para 'erro' (nada foi agendado).
      await db
        .update(contasAgenda)
        .set({ lembrete_status: "erro" })
        .where(eq(contasAgenda.id, nova.id))
        .catch(() => {});
    }
  }

  revalidatePath("/conversas");
  revalidatePath("/agenda");
  return { ok: true };
}
