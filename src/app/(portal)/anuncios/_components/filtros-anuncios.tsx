"use client";

import { PLATAFORMAS, type Periodo, type Plataforma } from "@/lib/mocks/anuncios";
import { cn } from "@/lib/utils";

export interface FiltrosAnunciosProps {
  periodo: Periodo;
  plataforma: Plataforma;
  /** Rotulo do chip "Personalizado" depois de aplicar um intervalo (ex.: "01/07 – 13/07"). */
  rotuloPersonalizado: string | null;
  onPeriodo: (periodo: Periodo) => void;
  onPlataforma: (plataforma: Plataforma) => void;
  /** "Personalizado" nao troca o periodo direto: abre o modal de datas. */
  onAbrirPeriodo: () => void;
}

export interface ChipProps {
  rotulo: string;
  ativo: boolean;
  onClick: () => void;
  /** O chip abre um modal em vez de aplicar o filtro na hora (avisa o leitor de tela). */
  abreModal?: boolean;
}

/**
 * Chip de filtro — mesmo pill das Conversas: ativo = azul translucido + texto violeta.
 * Exportado porque o modal de periodo usa exatamente o mesmo chip nos atalhos.
 */
export function Chip({ rotulo, ativo, onClick, abreModal = false }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      aria-haspopup={abreModal ? "dialog" : undefined}
      className={cn(
        "cursor-pointer rounded-pill border px-3 py-[5px] text-[11.5px] font-medium whitespace-nowrap",
        "transition-colors duration-150 ease-out",
        ativo
          ? "border-primario/50 bg-primario/18 text-violet-soft"
          : "border-borda bg-surface text-txt-muted hover:text-txt-primary",
      )}
    >
      {rotulo}
    </button>
  );
}

/** Filtros da tela: periodo (7d / 30d / personalizado) e plataforma (Meta / Google). */
export function FiltrosAnuncios({
  periodo,
  plataforma,
  rotuloPersonalizado,
  onPeriodo,
  onPlataforma,
  onAbrirPeriodo,
}: FiltrosAnunciosProps) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Período">
        <Chip rotulo="7 dias" ativo={periodo === "7d"} onClick={() => onPeriodo("7d")} />
        <Chip rotulo="30 dias" ativo={periodo === "30d"} onClick={() => onPeriodo("30d")} />
        <Chip
          rotulo={rotuloPersonalizado ?? "Personalizado"}
          ativo={periodo === "custom"}
          onClick={onAbrirPeriodo}
          abreModal
        />
      </div>

      <span className="h-5 w-px bg-borda-2" aria-hidden="true" />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Plataforma">
        {PLATAFORMAS.map((opcao) => (
          <Chip
            key={opcao}
            rotulo={`${opcao} Ads`}
            ativo={plataforma === opcao}
            onClick={() => onPlataforma(opcao)}
          />
        ))}
      </div>
    </div>
  );
}
