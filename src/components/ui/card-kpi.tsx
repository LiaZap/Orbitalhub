import { Card, LabelCaps } from "@/components/ui/card";
import { Sparkline } from "@/components/ui/sparkline";
import { cn } from "@/lib/utils";

/**
 * Card de KPI — label em CAPS, numero em Space Grotesk, delta verde/vermelho
 * com "vs. mes anterior" (design-system.md secao 5).
 *
 * A cor do delta NAO vem do sinal: vem de `bom`. No prototipo, "−4% ▼" em
 * CONVERSAS EM ABERTO e VERDE (cair e bom) e "−18% ▲ melhor" em 1a RESPOSTA
 * tambem e verde. Quem sabe se a variacao e boa e a tela, nao o componente.
 */
export interface CardKpiProps {
  label: string;
  valor: string;
  /** Texto livre do delta, como no prototipo: "+12% ▲", "−4% ▼", "−18% ▲ melhor". */
  delta?: string;
  /** Verde quando true, vermelho quando false. Independe do sinal. */
  bom?: boolean;
  /** Texto de comparacao. Padrao: "vs. mês anterior". */
  comparacao?: string;
  /**
   * Numero-heroi do Painel (layout B): 32px + gradiente de faturamento.
   * Usar no MAXIMO uma vez por tela.
   */
  heroi?: boolean;
  /** Indice do card na grade — alimenta o stagger de 50ms da animacao rise. */
  indice?: number;
  /** Serie de tendencia — mostra um sparkline no canto (padrao "Program task"). */
  serie?: readonly number[];
  className?: string;
}

export function CardKpi({
  label,
  valor,
  delta,
  bom = true,
  comparacao = "vs. mês anterior",
  heroi = false,
  indice = 0,
  serie,
  className,
}: CardKpiProps) {
  // Sparkline segue o mesmo tom do delta: ciano quando neutro, erro quando ruim.
  const corSparkline = bom ? "var(--ciano)" : "var(--erro)";

  return (
    <Card
      className={cn("flex flex-col gap-2 px-5 py-4.5 motion-safe:animate-rise", className)}
      style={{ animationDelay: `${indice * 50}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <LabelCaps>{label}</LabelCaps>
        {serie && <Sparkline serie={serie} cor={corSparkline} />}
      </div>

      <div
        className={cn(
          "tabular font-display leading-none font-bold",
          heroi ? "text-[32px]" : "text-[26px] text-txt-primary",
        )}
        style={
          heroi
            ? {
                background: "var(--gradiente-faturamento)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }
            : undefined
        }
      >
        {valor}
      </div>

      {delta && (
        <div className="text-[12.5px] whitespace-nowrap">
          <span className={cn("font-semibold", bom ? "text-sucesso" : "text-erro")}>{delta}</span>{" "}
          <span className="font-normal text-txt-muted">{comparacao}</span>
        </div>
      )}
    </Card>
  );
}
