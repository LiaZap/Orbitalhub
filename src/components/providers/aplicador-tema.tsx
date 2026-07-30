"use client";

import * as React from "react";

import { contrasteTexto, derivarHover, ehHexValido } from "@/lib/tema/paletas";

/**
 * Aplica o tema white-label do tenant (acento + fundo da sidebar).
 * - Preset → atributo `data-acento`/`data-sidebar` (cores no CSS, globals.css).
 * - Acento LIVRE (hex) → variáveis inline no wrapper: `--primario`,
 *   `--primario-hover` (derivado) e `--texto-sobre-solido` (contraste AA
 *   calculado), que herdam para todo o portal.
 * Wrapper `display:contents`; custom properties herdam mesmo assim. Renderiza
 * no SSR (sem flash) e expõe `aplicar` p/ o editor dar feedback INSTANTÂNEO.
 */
interface CtxTema {
  aplicar: (acento: string, sidebar: string) => void;
  /** Logo white-label aplicada (data URI) — a sidebar lê daqui. */
  logo: string | null;
  /** Preview instantâneo da logo (o editor mostra na sidebar antes de persistir). */
  aplicarLogo: (logo: string | null) => void;
}
const Contexto = React.createContext<CtxTema | null>(null);

export function useAplicadorTema(): CtxTema {
  const ctx = React.useContext(Contexto);
  if (!ctx) throw new Error("useAplicadorTema precisa estar dentro de <AplicadorTema>");
  return ctx;
}

/** Estilo inline do acento livre (validado); null p/ preset. Defesa: só hex entra em style. */
function estiloAcento(acento: string): React.CSSProperties | undefined {
  if (!ehHexValido(acento)) return undefined;
  return {
    "--primario": acento,
    "--primario-hover": derivarHover(acento),
    "--texto-sobre-solido": contrasteTexto(acento),
  } as React.CSSProperties;
}

export function AplicadorTema({
  acento,
  sidebar,
  logo: logoInicial,
  children,
}: {
  acento: string;
  sidebar: string;
  logo: string | null;
  children: React.ReactNode;
}) {
  const [tema, setTema] = React.useState({ acento, sidebar });
  const [logo, setLogo] = React.useState<string | null>(logoInicial);

  // Re-sincroniza quando o servidor manda um tema novo (após revalidate).
  React.useEffect(() => {
    setTema({ acento, sidebar });
  }, [acento, sidebar]);
  React.useEffect(() => {
    setLogo(logoInicial);
  }, [logoInicial]);

  const aplicar = React.useCallback((a: string, s: string) => setTema({ acento: a, sidebar: s }), []);
  const aplicarLogo = React.useCallback((l: string | null) => setLogo(l), []);
  const valor = React.useMemo(() => ({ aplicar, logo, aplicarLogo }), [aplicar, logo, aplicarLogo]);

  const custom = ehHexValido(tema.acento);
  return (
    <Contexto.Provider value={valor}>
      <div
        data-acento={custom ? "custom" : tema.acento}
        data-sidebar={tema.sidebar}
        style={estiloAcento(tema.acento)}
        className="contents"
      >
        {children}
      </div>
    </Contexto.Provider>
  );
}
