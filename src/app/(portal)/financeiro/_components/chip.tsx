import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Chip de escolha unica — abas, seletor de loja, filtros e opcoes dos modais.
 * Mesmo desenho do prototipo (pill translucido azul quando ativo) e o mesmo
 * padrao ja usado nos modais de Cobrancas e Funil.
 */
export function chipClasse(ativo: boolean): string {
  return cn(
    "cursor-pointer rounded-pill border px-3 py-1.5 text-[12px] font-medium",
    "transition-colors duration-150 ease-out",
    ativo
      ? "border-primario bg-primario/15 text-violet-soft"
      : "border-borda-2 text-txt-muted hover:border-borda-4 hover:text-txt-primary",
  );
}

export interface ChipProps extends React.ComponentProps<"button"> {
  ativo: boolean;
}

export function Chip({ ativo, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      className={cn(chipClasse(ativo), className)}
      {...props}
    />
  );
}
