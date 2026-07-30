import { notFound } from "next/navigation";

import { Galeria } from "./_components/galeria";

/**
 * Galeria dos componentes base (design-system.md secao 5).
 * Superficie de validacao — NAO e tela de produto. Some em produção.
 */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="mx-auto max-w-[1320px] px-8 py-7">
      <header className="mb-6">
        <h1 className="font-display text-[32px] font-bold text-txt-primary">Design System</h1>
        <p className="mt-1 text-[13px] text-txt-muted">
          Componentes base da etapa 1. Alterne o tema e as personas na barra de cima para
          conferir os dois temas e o RBAC.
        </p>
      </header>

      <Galeria />
    </div>
  );
}
