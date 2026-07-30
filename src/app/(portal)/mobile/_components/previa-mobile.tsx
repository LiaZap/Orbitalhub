"use client";

import { useSessao } from "@/components/providers/sessao-provider";
import { temPermissao, usaCentralOrbital } from "@/lib/auth/permissoes";
import { TelaConversas } from "./tela-conversas";
import { TelaCriativos } from "./tela-criativos";
import { TelaPainel } from "./tela-painel";

interface PreviaMobileProps {
  saudacao: string;
  data: string;
}

/**
 * Três frames de celular lado a lado (Painel · Criativos · Conversas), cada um
 * com a bottom navigation de 5 itens. Só uma prévia dos fluxos do cliente.
 */
export function PreviaMobile({ saudacao, data }: PreviaMobileProps) {
  const { sessao, papel } = useSessao();

  // A Equipe Orbital tem app próprio (Central Orbital) e nunca vê o portal do
  // cliente. O Shell já redireciona esse papel; aqui só evitamos o flash.
  // Quando o login real existir, getSessao devolve o papel e a page barra no servidor.
  if (usaCentralOrbital(papel)) return null;

  // RBAC (docs/rbac.md): Criativos é do Dono e do Gestor — o Vendedor não vê o
  // módulo, então o frame de Criativos não entra na prévia dele.
  const veCriativos = temPermissao(sessao, "criativos:ver");

  return (
    <div className="mx-auto w-full max-w-[1280px] px-8 py-7">
      <header className="mb-6 motion-safe:animate-rise">
        <h1 className="font-display text-[32px] font-bold text-txt-primary">Prévia mobile</h1>
        <p className="mt-1 max-w-[560px] text-[13px] text-txt-muted">
          Fluxos do cliente no celular. A sidebar vira uma bottom navigation de 5 itens, com
          toques de no mínimo 44px.
        </p>
      </header>

      <div className="flex flex-wrap items-start gap-9 motion-safe:animate-rise">
        <TelaPainel saudacao={saudacao} data={data} />
        {veCriativos && <TelaCriativos />}
        <TelaConversas />
      </div>
    </div>
  );
}
