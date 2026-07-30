import { Card, CardTitulo } from "@/components/ui/card";
import { ATIVIDADE_RECENTE, type ItemAtividade } from "@/lib/mocks/painel";
import { cn } from "@/lib/utils";

const DOT: Record<ItemAtividade["tom"], string> = {
  sucesso: "bg-sucesso",
  primario: "bg-primario",
  informativo: "bg-ciano",
};

/** "Atividade recente" — timeline com divisores `--hairline`. */
export function CartaoAtividade({ denso = false }: { denso?: boolean }) {
  return (
    <Card className={denso ? "p-4" : "p-5"}>
      <CardTitulo className={cn("mb-3.5", denso && "mb-2 text-[15px]")}>
        Atividade recente
      </CardTitulo>

      <ul className="flex flex-col">
        {ATIVIDADE_RECENTE.map((item) => (
          <li
            key={item.texto}
            className={cn(
              "flex items-start gap-3 border-b border-hairline last:border-0",
              denso ? "items-center gap-2.5 py-2" : "py-2.5",
            )}
          >
            <span
              className={cn(
                "mt-1 size-[9px] shrink-0 rounded-pill",
                denso && "mt-0",
                DOT[item.tom],
              )}
            />
            <span className={cn("flex-1", denso ? "text-[12.5px]" : "text-[13px]")}>
              {item.texto}
            </span>
            <span
              className={cn(
                "tabular whitespace-nowrap text-txt-muted",
                denso ? "text-[11px]" : "text-[11.5px]",
              )}
            >
              {item.quando}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
