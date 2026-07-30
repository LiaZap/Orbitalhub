import "server-only";

import { and, asc, desc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import {
  contasArquivos,
  contasProjetos,
  contasTarefas,
  contasTickets,
} from "@/lib/db/schema/processos";
import type {
  Arquivo,
  Extensao,
  Prioridade,
  Projeto,
  ResponsavelTarefa,
  StatusProjeto,
  StatusTicket,
  Tarefa,
  Ticket,
} from "@/lib/mocks/processos";

/** Projetos do tenant (leitura). Ordem de cadastro. */
export async function listarProjetos(contaId: string): Promise<Projeto[]> {
  const linhas = await db
    .select()
    .from(contasProjetos)
    .where(and(eq(contasProjetos.conta_id, contaId), eq(contasProjetos.is_deleted, false)))
    .orderBy(asc(contasProjetos.created_at));

  return linhas.map((p) => ({
    id: p.chave,
    nome: p.nome,
    responsavel: p.responsavel,
    prazo: p.prazo,
    progresso: p.progresso,
    status: p.status as StatusProjeto,
  }));
}

/** Tarefas do tenant (leitura + toggle). Ordem de cadastro (t1…t4). */
export async function listarTarefas(contaId: string): Promise<Tarefa[]> {
  const linhas = await db
    .select()
    .from(contasTarefas)
    .where(and(eq(contasTarefas.conta_id, contaId), eq(contasTarefas.is_deleted, false)))
    .orderBy(asc(contasTarefas.created_at));

  return linhas.map((t) => ({
    id: t.chave,
    texto: t.texto,
    responsavel: t.responsavel as ResponsavelTarefa,
    prazo: t.prazo,
    prioridade: t.prioridade as Prioridade,
    concluida: t.concluida,
  }));
}

/** Arquivos do tenant (leitura). Ordem de cadastro. */
export async function listarArquivos(contaId: string): Promise<Arquivo[]> {
  const linhas = await db
    .select()
    .from(contasArquivos)
    .where(and(eq(contasArquivos.conta_id, contaId), eq(contasArquivos.is_deleted, false)))
    .orderBy(asc(contasArquivos.created_at));

  return linhas.map((a) => ({
    id: a.chave,
    nome: a.nome,
    extensao: a.extensao as Extensao,
    tamanho: a.tamanho,
  }));
}

/** Tickets do tenant (leitura + criação). Mais recentes primeiro (número desc). */
export async function listarTickets(contaId: string): Promise<Ticket[]> {
  const linhas = await db
    .select()
    .from(contasTickets)
    .where(and(eq(contasTickets.conta_id, contaId), eq(contasTickets.is_deleted, false)))
    .orderBy(desc(contasTickets.numero));

  return linhas.map((t) => ({
    numero: t.numero,
    titulo: t.titulo,
    data: t.data,
    status: t.status as StatusTicket,
  }));
}
