import Link from "next/link";

import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";

/**
 * Fallback para rota DESCONHECIDA (as 21 telas reais tem pagina propria). O
 * titulo vem do slug — nao importamos a nav aqui de proposito: ela carrega os
 * icones Phosphor (client, usam createContext) e quebraria este server component.
 */
export default async function ModuloEmConstrucao({
  params,
}: {
  params: Promise<{ modulo: string[] }>;
}) {
  const { modulo } = await params;
  const ultimo = modulo.at(-1) ?? "";
  const titulo = ultimo ? ultimo.charAt(0).toUpperCase() + ultimo.slice(1) : "Módulo";

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-5 px-8 py-7 text-center">
      <AnelOrbital tamanho={64}>
        <span className="text-[22px]">🛰️</span>
      </AnelOrbital>

      <div className="space-y-1.5">
        <h1 className="font-display text-[32px] font-bold text-txt-primary">{titulo}</h1>
        <p className="max-w-md text-[13px] text-txt-muted">
          Esta tela ainda não foi construída. O shell (menu, temas, permissões) já está de
          pé — as telas vêm na sequência.
        </p>
      </div>

      <Botao variante="secundario" asChild>
        <Link href="/design-system">Ver os componentes base</Link>
      </Botao>
    </div>
  );
}
