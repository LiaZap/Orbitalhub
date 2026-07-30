import { CircleDot, GalleryHorizontalEnd, Image, Video, type LucideIcon } from "lucide-react";

import type { BadgeProps } from "@/components/ui/badge";
import type { TipoCriativo } from "@/lib/mocks/criativos";

/**
 * Aparencia por tipo de peca (prototipo: typeIcon() + typeBadge()).
 * Imagem = ciano · Video = azul · Carrossel = verde · Story = ambar.
 */
type TomBadge = NonNullable<BadgeProps["tom"]>;

export const TOM_TIPO: Record<TipoCriativo, TomBadge> = {
  Imagem: "informativo",
  Vídeo: "primario",
  Carrossel: "sucesso",
  Story: "atencao",
};

/**
 * Thumb da peca: gradiente ESCURO tingido com a cor do tipo.
 *
 * Usa --thumb-base/--thumb-fundo (escuros fixos nos dois temas) e nao
 * --bg-elevated/--bg-deep: o handoff pede thumb escura SEMPRE, senao ela clareia
 * junto com o tema claro e o icone branco some.
 */
export const GRADIENTE_TIPO: Record<TipoCriativo, string> = {
  Imagem:
    "linear-gradient(135deg, color-mix(in srgb, var(--ciano) 16%, var(--thumb-base)), var(--thumb-fundo))",
  Vídeo:
    "linear-gradient(135deg, color-mix(in srgb, var(--primario) 20%, var(--thumb-base)), var(--thumb-fundo))",
  Carrossel:
    "linear-gradient(135deg, color-mix(in srgb, var(--sucesso) 14%, var(--thumb-base)), var(--thumb-fundo))",
  Story:
    "linear-gradient(135deg, color-mix(in srgb, var(--atencao) 14%, var(--thumb-base)), var(--thumb-fundo))",
};

const ICONE: Record<TipoCriativo, LucideIcon> = {
  Imagem: Image,
  Vídeo: Video,
  Carrossel: GalleryHorizontalEnd,
  Story: CircleDot,
};

export interface IconeTipoProps {
  tipo: TipoCriativo;
  className?: string;
}

export function IconeTipo({ tipo, className }: IconeTipoProps) {
  const Icone = ICONE[tipo];
  return <Icone className={className} strokeWidth={1.5} aria-hidden="true" />;
}
