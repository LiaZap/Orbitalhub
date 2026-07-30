import { AnelOrbital } from "@/components/ui/anel-orbital";
import type { Vendedor } from "@/lib/mocks/equipe";
import { cn } from "@/lib/utils";

export interface AvatarVendedorProps {
  vendedor: Vendedor;
  /** Diametro do circulo, em px. 34 no ranking, 44 no drill-down. */
  tamanho?: number;
  /** 1o do ranking: ganha o anel orbital DOURADO (design-system.md secao 4). */
  ouro?: boolean;
  className?: string;
}

/**
 * Avatar translucido do vendedor (cor da marca a 15% de alfa + iniciais).
 * O 1o colocado vem dentro do <AnelOrbital ouro> — os demais recebem o mesmo
 * respiro de 1.5px para que a linha do ranking nao "pule" ao reordenar.
 */
export function AvatarVendedor({
  vendedor,
  tamanho = 34,
  ouro = false,
  className,
}: AvatarVendedorProps) {
  const circulo = (
    <span
      aria-hidden="true"
      className="flex size-full items-center justify-center rounded-pill font-sans font-semibold"
      style={{
        fontSize: Math.round(tamanho * 0.36),
        background: `color-mix(in srgb, ${vendedor.cor} 15%, transparent)`,
        color: vendedor.cor,
      }}
    >
      {vendedor.iniciais}
    </span>
  );

  if (ouro) {
    return (
      <AnelOrbital ouro tamanho={tamanho} className={className}>
        {circulo}
      </AnelOrbital>
    );
  }

  return (
    <span
      className={cn("block shrink-0 rounded-pill p-[1.5px]", className)}
      style={{ width: tamanho + 3, height: tamanho + 3 }}
    >
      {circulo}
    </span>
  );
}
