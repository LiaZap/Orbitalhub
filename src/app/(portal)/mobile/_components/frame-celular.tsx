"use client";

import {
  Calendar,
  Images,
  LayoutGrid,
  MessageCircle,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";

import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export type ItemNav = "painel" | "conversas" | "agenda" | "criativos" | "mais";

const NAV: readonly { chave: ItemNav; rotulo: string; Icone: LucideIcon }[] = [
  { chave: "painel", rotulo: "Painel", Icone: LayoutGrid },
  { chave: "conversas", rotulo: "Conversas", Icone: MessageCircle },
  { chave: "agenda", rotulo: "Agenda", Icone: Calendar },
  { chave: "criativos", rotulo: "Criativos", Icone: Images },
  { chave: "mais", rotulo: "Mais", Icone: MoreHorizontal },
];

/**
 * Frame de celular (360px, radius 38px) da prévia: header fixo no topo, corpo
 * rolável e a bottom navigation de 5 itens (hit targets >= 44px).
 *
 * Sem sombra e sem hex: a moldura é a borda 1px `--border-3`. O `inset` do
 * protótipo é uma sombra — proibida no design system, então foi omitida.
 */
export function FrameCelular({
  navAtivo,
  header,
  children,
}: {
  navAtivo: ItemNav;
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  const { toast } = useToast();

  return (
    <div className="flex h-[740px] w-[360px] shrink-0 flex-col overflow-hidden rounded-[38px] border border-borda-3 bg-deep">
      {header}
      <div className="flex-1 overflow-y-auto">{children}</div>
      <nav
        className="flex shrink-0 border-t border-borda bg-surface px-1.5 pt-2 pb-3.5"
        aria-label="Navegação do app"
      >
        {NAV.map(({ chave, rotulo, Icone }) => {
          const ativo = chave === navAtivo;
          return (
            <button
              key={chave}
              type="button"
              aria-current={ativo ? "page" : undefined}
              onClick={() => toast(`Prévia · ${rotulo}`, "primario")}
              className={cn(
                "flex min-h-[44px] flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-controle",
                ativo ? "text-primario" : "text-txt-muted hover:text-txt-primary",
              )}
            >
              <Icone className="size-[19px]" strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[9.5px] font-medium">{rotulo}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
