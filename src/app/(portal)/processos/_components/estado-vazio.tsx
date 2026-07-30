import { AnelOrbital } from "@/components/ui/anel-orbital";

export interface EstadoVazioProps {
  titulo: string;
  descricao: string;
  /** Emoji do anel orbital — o unico ornamento tematico permitido no vazio. */
  simbolo?: string;
}

/** Estado VAZIO das abas — anel orbital + copy com personalidade sobria. */
export function EstadoVazio({ titulo, descricao, simbolo = "🛰️" }: EstadoVazioProps) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-card border border-borda bg-surface px-8 py-14 text-center motion-safe:animate-rise">
      <AnelOrbital tamanho={64}>
        <span className="text-[22px]">{simbolo}</span>
      </AnelOrbital>

      <div>
        <p className="font-display text-[17px] font-medium text-txt-primary">{titulo}</p>
        <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-txt-muted">
          {descricao}
        </p>
      </div>
    </div>
  );
}
