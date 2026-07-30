import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Botao — design-system.md secao 5.
 * Variantes: primario / secundario / fantasma / destrutivo. Foco ciano 2px.
 * Sem sombra (regra do design system).
 */
const botaoVariants = cva(
  cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-controle",
    "font-medium transition-colors duration-150 ease-out cursor-pointer",
    "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
    "disabled:pointer-events-none disabled:opacity-55",
    "[&_svg]:shrink-0 [&_svg]:size-4",
  ),
  {
    variants: {
      variante: {
        primario: "bg-primario text-sobre-solido hover:bg-primario-hover",
        secundario:
          "border border-borda-3 bg-transparent text-txt-primary hover:bg-elevated hover:border-borda-4",
        fantasma: "bg-transparent text-txt-muted hover:bg-elevated hover:text-txt-primary",
        destrutivo:
          "border border-erro/50 bg-erro/10 text-erro hover:bg-erro/20 hover:border-erro",
        sucesso: "bg-sucesso text-sucesso-texto hover:brightness-110 font-semibold",
      },
      tamanho: {
        sm: "h-8 px-3 text-xs",
        md: "h-9 px-4 text-[13px]",
        lg: "h-11 px-5 text-[13.5px]",
        /** Hit target mobile >= 44px. */
        movel: "h-11 px-5 text-[14px] w-full",
        icone: "size-9 p-0",
      },
    },
    defaultVariants: {
      variante: "primario",
      tamanho: "md",
    },
  },
);

export interface BotaoProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof botaoVariants> {
  /** Renderiza no elemento filho (ex.: <Link>) em vez de <button>. */
  asChild?: boolean;
}

export function Botao({
  className,
  variante,
  tamanho,
  asChild = false,
  type = "button",
  ...props
}: BotaoProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type={asChild ? undefined : type}
      className={cn(botaoVariants({ variante, tamanho }), className)}
      {...props}
    />
  );
}

export { botaoVariants };
