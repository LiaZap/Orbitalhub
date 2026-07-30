"use client";

import * as React from "react";

/** Resumo da empresa (CNPJ/loja) para o seletor da topbar — só o que a UI mostra. */
export interface EmpresaResumo {
  id: string;
  nome: string;
  apelido: string;
  tipo: string;
  /** Token de cor do avatar (ex.: "var(--ciano)"). */
  cor: string;
}

/** Valor da seleção quando o Dono está vendo TODAS as empresas. */
export const TODAS_EMPRESAS = "todas";

const CHAVE = "orbital-empresa-ativa";

interface ContextoEmpresa {
  empresas: readonly EmpresaResumo[];
  /** Id da empresa ativa OU `TODAS_EMPRESAS`. */
  ativa: string;
  setAtiva: (id: string) => void;
  /** A empresa ativa resolvida (null = todas). */
  empresaAtiva: EmpresaResumo | null;
}

const Contexto = React.createContext<ContextoEmpresa | null>(null);

export function useEmpresa(): ContextoEmpresa {
  const ctx = React.useContext(Contexto);
  if (!ctx) throw new Error("useEmpresa precisa estar dentro de <EmpresaProvider>");
  return ctx;
}

/**
 * Empresas (CNPJs) que o Dono tem cadastradas + qual está ATIVA no momento. A
 * lista vem do servidor (`listarEmpresas`); a escolha persiste no localStorage.
 * O SSR começa em "todas" (não há storage no servidor) e re-sincroniza no mount.
 */
export function EmpresaProvider({
  empresas,
  children,
}: {
  empresas: readonly EmpresaResumo[];
  children: React.ReactNode;
}) {
  const [ativa, setAtivaEstado] = React.useState<string>(TODAS_EMPRESAS);

  // Re-sincroniza com a escolha salva (validando contra a lista atual do tenant).
  React.useEffect(() => {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo === TODAS_EMPRESAS || empresas.some((e) => e.id === salvo)) {
        setAtivaEstado(salvo as string);
      } else {
        setAtivaEstado(TODAS_EMPRESAS);
      }
    } catch {
      // localStorage indisponível (modo privado) — segue em "todas".
    }
  }, [empresas]);

  const setAtiva = React.useCallback((id: string) => {
    setAtivaEstado(id);
    try {
      localStorage.setItem(CHAVE, id);
    } catch {
      // sem persistência — a escolha vale só nesta sessão.
    }
  }, []);

  const empresaAtiva = React.useMemo(
    () => empresas.find((e) => e.id === ativa) ?? null,
    [empresas, ativa],
  );

  const valor = React.useMemo<ContextoEmpresa>(
    () => ({ empresas, ativa, setAtiva, empresaAtiva }),
    [empresas, ativa, setAtiva, empresaAtiva],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
