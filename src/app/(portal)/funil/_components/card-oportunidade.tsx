import { Badge } from "@/components/ui/badge";
import { rotuloDias, formatarReais, tomDaOrigem, type Oportunidade } from "@/lib/mocks/funil";

export interface CardOportunidadeProps {
  oportunidade: Oportunidade;
  /** Detalhe ja resolvido pelo nicho do tenant (escola fala de matricula...). */
  detalhe: string;
}

/**
 * Card do kanban. A moldura (borda, fundo, drag) e do componente <Kanban>;
 * aqui mora so o conteudo. Valor em VERDE — e a informacao que o dono procura.
 */
export function CardOportunidade({ oportunidade, detalhe }: CardOportunidadeProps) {
  const { nome, valor, origem, diasNaEtapa, responsavel } = oportunidade;

  return (
    <div className="px-[13px] py-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate text-[13px] font-semibold text-txt-primary">{nome}</span>
        <span className="tabular shrink-0 text-[12.5px] font-semibold text-sucesso">
          {formatarReais(valor)}
        </span>
      </div>

      <p className="mt-[3px] text-[11.5px] leading-[1.4] text-txt-muted">{detalhe}</p>

      <div className="mt-2.5 flex items-center gap-2">
        <Badge tom={tomDaOrigem(origem)}>{origem}</Badge>

        <span className="tabular ml-auto text-[10.5px] text-txt-muted">
          {rotuloDias(diasNaEtapa)}
        </span>

        <span
          className="flex size-5 shrink-0 items-center justify-center rounded-pill bg-bubble-out text-[8.5px] font-semibold text-violet-soft"
          title={`Responsável: ${responsavel}`}
        >
          {responsavel}
        </span>
      </div>
    </div>
  );
}
