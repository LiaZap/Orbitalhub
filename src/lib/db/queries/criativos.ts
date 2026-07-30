import "server-only";

import { and, asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { contasCriativos } from "@/lib/db/schema/criativos";
import type { ColunaCriativo, Criativo, TipoCriativo } from "@/lib/mocks/criativos";

/** Criativos do tenant. Multi-tenant + soft-delete, ordem de cadastro (c1…c8). */
export async function listarCriativos(contaId: string): Promise<Criativo[]> {
  const linhas = await db
    .select()
    .from(contasCriativos)
    .where(and(eq(contasCriativos.conta_id, contaId), eq(contasCriativos.is_deleted, false)))
    .orderBy(asc(contasCriativos.created_at));

  return linhas.map((c) => ({
    id: c.chave,
    coluna: c.coluna as ColunaCriativo,
    titulo: c.titulo,
    tipo: c.tipo as TipoCriativo,
    prazo: c.prazo,
    campanha: c.campanha,
    autor: c.autor,
    autorIniciais: c.autor_iniciais,
    legenda: c.legenda,
  }));
}
