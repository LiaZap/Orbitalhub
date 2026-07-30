import { Badge } from "@/components/ui/badge";
import { formatarReais } from "@/lib/mocks/funil";
import type { Prospect } from "@/lib/mocks/central";

/** Origem -> tom da Badge (mesma leitura de cor do funil do cliente). */
const TOM_ORIGEM: Record<string, "sucesso" | "primario" | "informativo" | "atencao" | "neutro"> = {
  "Indicação": "sucesso",
  Instagram: "primario",
  "Anúncio": "informativo",
  WhatsApp: "atencao",
};

export interface CardProspectProps {
  prospect: Prospect;
}

/**
 * Card do kanban da AGENCIA. A moldura (borda, fundo, drag) e do <Kanban>;
 * aqui mora so o conteudo. O valor em VERDE e o MRR/mes potencial do plano.
 */
export function CardProspect({ prospect }: CardProspectProps) {
  const { nome, mrrPotencial, origem, responsavel, quando } = prospect;
  const inicial = responsavel.slice(0, 1).toUpperCase();

  return (
    <div className="px-[13px] py-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate text-[13px] font-semibold text-txt-primary">{nome}</span>
        <span className="tabular shrink-0 text-[12.5px] font-semibold text-sucesso">
          {formatarReais(mrrPotencial)}
        </span>
      </div>

      <p className="mt-[3px] text-[11.5px] leading-[1.4] text-txt-muted">
        {responsavel} · {quando}
      </p>

      <div className="mt-2.5 flex items-center gap-2">
        <Badge tom={TOM_ORIGEM[origem] ?? "neutro"}>{origem}</Badge>

        <span className="ml-auto text-[10.5px] text-txt-muted">MRR/mês</span>

        <span
          className="flex size-5 shrink-0 items-center justify-center rounded-pill bg-bubble-out text-[8.5px] font-semibold text-violet-soft"
          title={`Responsável: ${responsavel}`}
        >
          {inicial}
        </span>
      </div>
    </div>
  );
}
