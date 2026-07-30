"use client";

import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Card } from "@/components/ui/card";
import type { Trilha } from "@/lib/mocks/academy";
import { CardTrilha } from "./card-trilha";

export interface GradeTrilhasProps {
  trilhas: readonly Trilha[];
  contaNome: string;
  onAbrir: (trilha: Trilha) => void;
}

/** Grade de trilhas (prototipo: acadGrid). Estado vazio com o anel orbital. */
export function GradeTrilhas({ trilhas, contaNome, onAbrir }: GradeTrilhasProps) {
  return (
    <>
      <h1 className="font-display text-[32px] font-bold text-txt-primary">Orbital Academy</h1>
      <p className="mt-1 mb-[22px] text-[13px] text-txt-muted">
        Trilhas de treinamento para a equipe {contaNome}
      </p>

      {trilhas.length === 0 ? (
        <Card className="flex flex-col items-center gap-4 px-8 py-14 text-center motion-safe:animate-rise">
          <AnelOrbital tamanho={64}>
            <span className="text-[22px]">🛰️</span>
          </AnelOrbital>
          <div>
            <p className="font-display text-[17px] font-medium text-txt-primary">
              Nenhuma trilha em órbita ainda
            </p>
            <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-txt-muted">
              O time da Orbital está gravando os treinamentos da sua equipe. Assim que a
              primeira trilha subir, ela aparece aqui.
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
          {trilhas.map((trilha, i) => (
            <CardTrilha key={trilha.id} trilha={trilha} indice={i} onAbrir={onAbrir} />
          ))}
        </div>
      )}
    </>
  );
}
