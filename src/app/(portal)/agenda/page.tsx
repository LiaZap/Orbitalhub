import { redirect } from "next/navigation";

import { temPermissao } from "@/lib/auth/permissoes";
import { getSessao } from "@/lib/auth/sessao";
import { listarCompromissos } from "@/lib/db/queries/agenda";
import { contaAtualId } from "@/lib/auth/sessao";
import { AgendaCliente } from "./_components/agenda-cliente";

// A Agenda lê do banco (compromissos por tenant) — sempre fresco.
export const dynamic = "force-dynamic";

/**
 * Agenda & Lembretes (SERVER) — resolve sessao + RBAC e passa dados prontos.
 *
 * RBAC (docs/rbac.md): os 3 papeis do portal veem a Agenda, mas com recortes
 * diferentes. QUEM ve QUAL compromisso e decidido por `compromissosVisiveis()`
 * — a mesma funcao que a server action usara para montar a query quando o banco
 * existir. O Vendedor nunca ve compromisso alheio.
 *
 * Esta guarda barra o acesso pela URL. A tela cliente RE-CHECA o papel porque o
 * segmented "VER COMO" da topbar troca a persona em runtime, sem recarregar.
 */
export default async function AgendaPage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");
  if (!temPermissao(sessao, "agenda:ver")) redirect("/");

  const contaId = await contaAtualId(); // tenant da sessão (demo)
  const compromissos = contaId ? await listarCompromissos(contaId) : [];

  return <AgendaCliente compromissosIniciais={compromissos} />;
}
