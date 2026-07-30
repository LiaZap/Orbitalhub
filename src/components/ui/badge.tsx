import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Badge/Pill translucido — cor do texto + a MESMA cor a ~12% de alfa no fundo
 * (design-system.md secao 1). Radius 999px.
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-pill px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
  {
    variants: {
      tom: {
        informativo: "bg-ciano/12 text-ciano",
        primario: "bg-primario/12 text-primario",
        sucesso: "bg-sucesso/12 text-sucesso",
        atencao: "bg-atencao/12 text-atencao",
        erro: "bg-erro/12 text-erro",
        neutro: "bg-elevated text-txt-muted",
      },
    },
    defaultVariants: {
      tom: "informativo",
    },
  },
);

export interface BadgeProps
  extends React.ComponentProps<"span">,
    VariantProps<typeof badgeVariants> {
  /** Mostra o dot colorido antes do texto. */
  comDot?: boolean;
}

export function Badge({ className, tom, comDot = false, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ tom }), className)} {...props}>
      {comDot && <span className="size-1.5 shrink-0 rounded-pill bg-current" />}
      {children}
    </span>
  );
}

export { badgeVariants };
