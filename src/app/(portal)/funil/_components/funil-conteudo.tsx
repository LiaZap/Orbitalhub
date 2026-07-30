import { listarOportunidades } from "@/lib/db/queries/funil";
import { contaAtualId } from "@/lib/auth/sessao";
import { FunilCliente } from "./funil-cliente";
import { FunilErro } from "./funil-erro";

/**
 * Busca do funil (SERVER, async) — fica sob <Suspense> para o esqueleto
 * aparecer enquanto carrega. Falha de leitura vira estado de erro com
 * "Tentar de novo" em vez de tela branca.
 *
 * O tenant do banco é resolvido pelo slug (demo: merlos) — o mesmo padrão das
 * outras telas com backend real (Conversas, Agenda).
 */
export async function FunilConteudo() {
  try {
    const contaId = await contaAtualId();
    const oportunidades = contaId ? await listarOportunidades(contaId) : [];
    return <FunilCliente oportunidades={oportunidades} />;
  } catch {
    return <FunilErro />;
  }
}
