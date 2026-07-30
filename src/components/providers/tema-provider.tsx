"use client";

import * as React from "react";

/** Dois temas. ESCURO e o padrao (docs/design-system.md). */
export type Tema = "escuro" | "claro";

const CHAVE = "orbital-tema";

interface ContextoTema {
  tema: Tema;
  alternar: () => void;
}

const Contexto = React.createContext<ContextoTema | null>(null);

export function useTema(): ContextoTema {
  const ctx = React.useContext(Contexto);
  if (!ctx) throw new Error("useTema precisa estar dentro de <TemaProvider>");
  return ctx;
}

/**
 * Script anti-flash: aplica o tema no <html> ANTES da primeira pintura.
 * Ordem: escolha SALVA do usuário > preferência do NAVEGADOR (prefers-color-scheme)
 * > escuro. Sem isso, o tema pisca no primeiro frame.
 */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem("${CHAVE}");if(t!=="claro"&&t!=="escuro"){t=matchMedia("(prefers-color-scheme: light)").matches?"claro":"escuro"}document.documentElement.setAttribute("data-theme",t)}catch(e){document.documentElement.setAttribute("data-theme","escuro")}})();`;

export function TemaProvider({ children }: { children: React.ReactNode }) {
  const [tema, setTema] = React.useState<Tema>("escuro");

  // Sincroniza o estado do React com o que o script anti-flash ja aplicou no DOM.
  React.useEffect(() => {
    const atual = document.documentElement.getAttribute("data-theme");
    if (atual === "claro" || atual === "escuro") setTema(atual);
  }, []);

  // Segue o navegador AO VIVO enquanto o usuário não fixar um tema no toggle.
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const aoMudar = (e: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem(CHAVE)) return; // escolha explícita vence
      } catch {
        return;
      }
      const novo: Tema = e.matches ? "claro" : "escuro";
      document.documentElement.setAttribute("data-theme", novo);
      setTema(novo);
    };
    mq.addEventListener("change", aoMudar);
    return () => mq.removeEventListener("change", aoMudar);
  }, []);

  const alternar = React.useCallback(() => {
    setTema((atual) => {
      const novo: Tema = atual === "escuro" ? "claro" : "escuro";
      document.documentElement.setAttribute("data-theme", novo);
      try {
        localStorage.setItem(CHAVE, novo);
      } catch {
        // localStorage indisponivel (modo privado) — o tema so nao persiste.
      }
      return novo;
    });
  }, []);

  const valor = React.useMemo(() => ({ tema, alternar }), [tema, alternar]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
