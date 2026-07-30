import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { contaAtualId, getSessao } from "@/lib/auth/sessao";
import {
  anotacoesPorConversa,
  aplicarPrevias,
  listarConversas,
  mensagensPorConversa,
} from "@/lib/db/queries/conversas";
import { CONEXAO_WHATSAPP } from "@/lib/mocks/conversas";
import { ConversasTela } from "./_components/conversas-tela";

/** Inbox ao vivo: lê o banco a cada request (sem cache de rota). */
export const dynamic = "force-dynamic";

/**
 * Conversas (SERVER) — resolve sessao + RBAC e LÊ DO BANCO (Postgres), não mais
 * dos mocks. Toda leitura filtra o tenant (`conta_id`) e `is_deleted = false`.
 *
 * O recorte por papel (Vendedor: só as suas + não atribuídas) roda em
 * `conversasVisiveis()` no cliente, para o "VER COMO" re-recortar em runtime.
 * Segurança de verdade é aqui no servidor: `temPermissao` antes de qualquer query.
 */
export default async function ConversasPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "conversas:ver")) redirect("/");

  // O tenant vem da SESSÃO (conta demo = Merlos, slug "merlos").
  const contaId = await contaAtualId();
  const conversas = contaId ? await listarConversas(contaId) : [];
  const mensagens = contaId ? await mensagensPorConversa(contaId) : {};
  const anotacoes = contaId ? await anotacoesPorConversa(contaId) : {};

  return (
    <ConversasTela
      conexao={CONEXAO_WHATSAPP}
      conversasIniciais={aplicarPrevias(conversas, mensagens)}
      mensagensIniciais={mensagens}
      anotacoesIniciais={anotacoes}
    />
  );
}
