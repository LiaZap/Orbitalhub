"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";

import { auth } from "@/lib/auth";
import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { db } from "@/lib/db";
import { account } from "@/lib/db/schema/auth";
import { contasAuditoria, contasUsuarios } from "@/lib/db/schema/configuracoes";
import { contasConversas } from "@/lib/db/schema/conversas";
import { contaAtualId } from "@/lib/auth/sessao";
import {
  auditarConvite,
  auditarExclusao,
  auditarPermissoes,
  criarUsuarioConvidado,
  papelAposEditar,
  type MatrizEditor,
  type NovoConvite,
  type PapelLabel,
  type RegistroAuditoria,
  type UsuarioConta,
} from "@/lib/mocks/configuracoes";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

/** Grava um registro de auditoria (append-only). Retorna o que a UI mostra. */
async function gravarAuditoria(contaId: string, r: RegistroAuditoria): Promise<RegistroAuditoria> {
  const chave = crypto.randomUUID();
  await db.insert(contasAuditoria).values({
    conta_id: contaId,
    chave,
    prefixo: r.prefixo,
    alvo: r.alvo,
    sufixo: r.sufixo,
    quando: r.quando,
    modified_by: SISTEMA,
  });
  return { ...r, id: chave };
}

/* ------------------------------- Convite ------------------------------- */

const conviteSchema = z.object({
  nome: z.string(),
  contato: z.string(),
  papel: z.enum(["Gestor", "Vendedor", "Personalizado"]),
});

export interface RespostaConvite {
  ok: boolean;
  usuario?: UsuarioConta;
  registro?: RegistroAuditoria;
  aviso?: string;
}

/** Convida um usuário (nasce "Convite pendente"). RBAC configuracoes:criar + tenant. */
export async function convidarUsuarioAction(convite: NovoConvite): Promise<RespostaConvite> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "configuracoes:criar")) {
    return { ok: false, aviso: "Você não pode convidar usuários." };
  }
  const parsed = conviteSchema.safeParse(convite);
  if (!parsed.success) return { ok: false, aviso: "Dados inválidos." };
  const d = parsed.data;
  if (!d.nome.trim()) return { ok: false, aviso: "Informe o nome de quem você está convidando." };
  if (d.contato.trim().length < 3) return { ok: false, aviso: "Informe um e-mail ou WhatsApp válido." };

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const derivado = criarUsuarioConvidado(d);
  const chave = crypto.randomUUID(); // não confia no id gerado no cliente
  const [criado] = await db
    .insert(contasUsuarios)
    .values({
      conta_id: contaId,
      chave,
      nome: derivado.nome,
      iniciais: derivado.iniciais,
      cor: derivado.cor,
      email: derivado.email,
      papel: derivado.papel,
      status: "Convite pendente",
      ultimo_acesso: "—",
      modified_by: SISTEMA,
    })
    .returning({ id: contasUsuarios.id });

  // Se o convite foi por E-MAIL: cria a credencial (senha aleatória inutilizável)
  // e dispara o e-mail de "definir senha" (reusa o fluxo de reset). Se foi por
  // WhatsApp/telefone, o usuário fica pendente e o Dono resolve o acesso.
  const email = derivado.email.trim().toLowerCase();
  if (criado && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    const semSenha = await hashPassword(randomUUID() + randomUUID());
    await db.insert(account).values({
      id: randomUUID(),
      accountId: criado.id,
      providerId: "credential",
      userId: criado.id,
      password: semSenha,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    try {
      await auth.api.requestPasswordReset({ body: { email, redirectTo: "/reset-password" } });
    } catch {
      // Falha no envio não derruba o convite — o usuário pode usar "Esqueci a senha".
    }
  }

  const registro = await gravarAuditoria(
    contaId,
    auditarConvite(sessao!.usuario.nome, derivado.nome, derivado.papel),
  );

  revalidatePath("/configuracoes");
  return { ok: true, usuario: { ...derivado, id: chave }, registro };
}

/* --------------------------- Salvar permissões --------------------------- */

const acaoBool = z.object({
  ver: z.boolean(),
  criar: z.boolean(),
  editar: z.boolean(),
  excluir: z.boolean(),
});
/** Shape EXATO da matriz (8 módulos × 4 ações) — barra payload forjado. */
const matrizSchema = z.object({
  conversas: acaoBool,
  anuncios: acaoBool,
  vendas: acaoBool,
  equipe: acaoBool,
  agenda: acaoBool,
  criativos: acaoBool,
  processos: acaoBool,
  academy: acaoBool,
});

export interface RespostaPermissoes {
  ok: boolean;
  papel?: PapelLabel;
  registro?: RegistroAuditoria;
  aviso?: string;
}

/** Salva a matriz de permissões de um usuário. RBAC configuracoes:editar + tenant. */
export async function salvarPermissoesAction(
  usuarioChave: string,
  matriz: MatrizEditor,
): Promise<RespostaPermissoes> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "configuracoes:editar")) {
    return { ok: false, aviso: "Você não pode alterar permissões." };
  }
  if (typeof usuarioChave !== "string" || !usuarioChave.trim()) {
    return { ok: false, aviso: "Usuário inválido." };
  }
  const parsed = matrizSchema.safeParse(matriz);
  if (!parsed.success) return { ok: false, aviso: "Permissões inválidas." };

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const [alvo] = await db
    .select({ nome: contasUsuarios.nome, papel: contasUsuarios.papel })
    .from(contasUsuarios)
    .where(and(eq(contasUsuarios.conta_id, contaId), eq(contasUsuarios.chave, usuarioChave), eq(contasUsuarios.is_deleted, false)))
    .limit(1);
  if (!alvo) return { ok: false, aviso: "Usuário não encontrado." };

  // Regra de segurança centralizada: Dono continua Dono; NÃO-Dono nunca vira Dono.
  const papel = papelAposEditar(alvo.papel as PapelLabel, parsed.data);

  await db
    .update(contasUsuarios)
    .set({ papel, permissoes: JSON.stringify(parsed.data), updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(contasUsuarios.conta_id, contaId), eq(contasUsuarios.chave, usuarioChave)));

  const registro = await gravarAuditoria(contaId, auditarPermissoes(sessao!.usuario.nome, alvo.nome));

  revalidatePath("/configuracoes");
  return { ok: true, papel, registro };
}

/* ------------------------------ Excluir ------------------------------ */

export interface RespostaExclusao {
  ok: boolean;
  registro?: RegistroAuditoria;
  aviso?: string;
}

/** Exclui (soft) um usuário e transfere os registros. RBAC configuracoes:excluir + tenant. */
export async function excluirUsuarioAction(
  usuarioChave: string,
  destinoChave: string,
): Promise<RespostaExclusao> {
  const sessao = await getSessao();
  if (!temPermissao(sessao, "configuracoes:excluir")) {
    return { ok: false, aviso: "Você não pode excluir usuários." };
  }
  if (typeof usuarioChave !== "string" || typeof destinoChave !== "string" || usuarioChave === destinoChave) {
    return { ok: false, aviso: "Dados inválidos." };
  }

  const contaId = await contaAtualId();
  if (!contaId) return { ok: false, aviso: "Conta não encontrada." };

  const [alvo] = await db
    .select({ id: contasUsuarios.id, nome: contasUsuarios.nome, papel: contasUsuarios.papel })
    .from(contasUsuarios)
    .where(and(eq(contasUsuarios.conta_id, contaId), eq(contasUsuarios.chave, usuarioChave), eq(contasUsuarios.is_deleted, false)))
    .limit(1);
  if (!alvo) return { ok: false, aviso: "Usuário não encontrado." };
  // O Dono NUNCA pode ser excluído (regra de negócio + segurança).
  if (alvo.papel === "Dono") return { ok: false, aviso: "O dono da conta não pode ser excluído." };

  // O destino da transferência precisa ser um usuário ATIVO do tenant (não o excluído).
  const [destino] = await db
    .select({ id: contasUsuarios.id, nome: contasUsuarios.nome })
    .from(contasUsuarios)
    .where(
      and(
        eq(contasUsuarios.conta_id, contaId),
        eq(contasUsuarios.chave, destinoChave),
        eq(contasUsuarios.status, "Ativo"),
        eq(contasUsuarios.is_deleted, false),
      ),
    )
    .limit(1);
  if (!destino) return { ok: false, aviso: "Escolha um usuário ativo para receber os registros." };

  // Transfere de fato as conversas do excluído para o destino (a auditoria não
  // pode afirmar uma transferência que não aconteceu). A FK roster↔conversas
  // ainda entra depois, então hoje pode reatribuir 0 linhas — mas excluir NUNCA
  // deixa conversa órfã apontando para um usuário removido.
  await db
    .update(contasConversas)
    .set({ atribuida_a: destino.id, updated_at: new Date(), modified_by: SISTEMA })
    .where(
      and(
        eq(contasConversas.conta_id, contaId),
        eq(contasConversas.atribuida_a, alvo.id),
        eq(contasConversas.is_deleted, false),
      ),
    );

  // Soft-delete idempotente: só audita se REALMENTE excluiu agora (WHERE filtra
  // is_deleted=false + returning) — evita auditoria duplicada em duplo-submit.
  const excluido = await db
    .update(contasUsuarios)
    .set({ is_deleted: true, deleted_at: new Date(), updated_at: new Date(), modified_by: SISTEMA })
    .where(and(eq(contasUsuarios.conta_id, contaId), eq(contasUsuarios.chave, usuarioChave), eq(contasUsuarios.is_deleted, false)))
    .returning({ chave: contasUsuarios.chave });
  if (excluido.length === 0) return { ok: false, aviso: "Usuário já foi excluído." };

  const registro = await gravarAuditoria(
    contaId,
    auditarExclusao(sessao!.usuario.nome, alvo.nome, destino.nome),
  );

  revalidatePath("/configuracoes");
  return { ok: true, registro };
}
