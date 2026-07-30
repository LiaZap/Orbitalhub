import { redirect } from "next/navigation";

import { getSessao } from "@/lib/auth/sessao";
import { dataPorExtenso, saudacao } from "@/lib/mocks/painel";
import { PreviaMobile } from "./_components/previa-mobile";

/**
 * Prévia mobile (SERVER). Qualquer papel do PORTAL vê — é só uma prévia dos
 * fluxos do cliente no celular. A saudação e a data são calculadas aqui e
 * viajam por prop para não divergir na hidratação (mesmo padrão do Painel).
 *
 * Não há guard de temPermissao no servidor: não existe módulo "mobile" e a
 * sessão mock devolve sempre o Dono. Quando o login real existir, getSessao
 * devolve o papel e esta page pode barrar a Equipe Orbital no servidor — por
 * ora o componente cliente esconde a tela para o papel "orbital".
 */
export default async function MobilePage() {
  const sessao = await getSessao();
  if (!sessao) redirect("/login");

  const agora = new Date();
  return <PreviaMobile saudacao={saudacao(agora)} data={dataPorExtenso(agora)} />;
}
