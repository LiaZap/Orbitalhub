import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Card — radius 12px, fundo `--bg-surface`, borda 1px `--border`.
 * SEM sombra: elevacao vem da cor de fundo + borda (design-system.md secao 3).
 */
export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-card border border-borda bg-surface p-4",
        className,
      )}
      {...props}
    />
  );
}

export function CardCabecalho({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mb-3 flex items-center justify-between gap-3", className)}
      {...props}
    />
  );
}

export function CardTitulo({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      className={cn("font-display text-[17px] font-medium text-txt-primary", className)}
      {...props}
    />
  );
}

export function CardDescricao({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p className={cn("text-[12px] text-txt-muted", className)} {...props} />
  );
}

export function CardConteudo({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("text-[13px] text-txt-soft", className)} {...props} />;
}

/** Label em CAPS: 10.5–11.5px + letter-spacing 0.05–0.06em. */
export function LabelCaps({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "text-[11px] font-medium uppercase tracking-[0.06em] text-txt-muted",
        className,
      )}
      {...props}
    />
  );
}
