"use client";

import * as React from "react";

import type { Papel } from "@/lib/auth/permissoes";
import { preset, type PresetNicho } from "@/lib/nichos/presets";
import type { Sessao } from "@/types/sessao";

/**
 * Contexto de sessao + tenant. A sessao REAL e montada no servidor
 * (src/lib/auth/sessao.ts) e entra aqui como `sessaoInicial`. O papel vem da
 * sessao — a UI nunca e a fonte da verdade: toda server action revalida.
 */
interface ContextoSessao {
  sessao: Sessao;
  papel: Papel;
  /** Preset de nicho do tenant — renomeia funil, etapas e cobrancas. */
  nicho: PresetNicho;
}

const Contexto = React.createContext<ContextoSessao | null>(null);

export function useSessao(): ContextoSessao {
  const ctx = React.useContext(Contexto);
  if (!ctx) throw new Error("useSessao precisa estar dentro de <SessaoProvider>");
  return ctx;
}

export function SessaoProvider({
  sessaoInicial,
  children,
}: {
  sessaoInicial: Sessao;
  children: React.ReactNode;
}) {
  const valor = React.useMemo<ContextoSessao>(
    () => ({
      sessao: sessaoInicial,
      papel: sessaoInicial.papel,
      nicho: preset(sessaoInicial.conta.nicho),
    }),
    [sessaoInicial],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
