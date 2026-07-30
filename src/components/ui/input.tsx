import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Estilo compartilhado por Input, Select e Textarea: radius 8px, foco ciano.
 *
 * NAO usar `outline-none` aqui: no Tailwind v4 ele seta `--tw-outline-style: none`
 * no proprio elemento, e o `focus-visible:outline-2` resolve `outline-style` a
 * partir dessa variavel — o anel de foco sairia invisivel.
 */
const campoBase = cn(
  "w-full rounded-controle border border-borda-2 bg-deep px-3 py-2",
  "text-[13px] text-txt-primary placeholder:text-txt-faint",
  "transition-colors duration-150 ease-out",
  "focus:border-ciano focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
  "disabled:cursor-not-allowed disabled:opacity-55",
);

export function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return <input type={type} className={cn(campoBase, "h-9", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(campoBase, "min-h-20 resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <select className={cn(campoBase, "h-9 cursor-pointer", className)} {...props}>
      {children}
    </select>
  );
}

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      className={cn("mb-1.5 block text-[12px] font-medium text-txt-muted", className)}
      {...props}
    />
  );
}

export interface CampoProps {
  label: string;
  erro?: string;
  children: React.ReactNode;
  className?: string;
}

/** Campo = Label + controle + erro, com id/aria-describedby ligados (a11y AA). */
export function Campo({ label, erro, children, className }: CampoProps) {
  const id = React.useId();
  const idErro = `${id}-erro`;

  return (
    <div className={cn("w-full", className)}>
      <Label htmlFor={id}>{label}</Label>
      {React.isValidElement<{
        id?: string;
        "aria-invalid"?: boolean;
        "aria-describedby"?: string;
      }>(children)
        ? React.cloneElement(children, {
            id,
            "aria-invalid": Boolean(erro),
            "aria-describedby": erro ? idErro : undefined,
          })
        : children}
      {erro && (
        <p id={idErro} role="alert" className="mt-1 text-[11.5px] text-erro">
          {erro}
        </p>
      )}
    </div>
  );
}

export { campoBase };
