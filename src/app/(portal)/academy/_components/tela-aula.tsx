"use client";

import * as React from "react";
import { ArrowLeft, Check, Download, FileText, Link2, Play } from "lucide-react";

import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";
import { Card, LabelCaps } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import {
  BARRA_PROGRESSO,
  aulaDeAbertura,
  resumoDaTrilha,
  trilhaConcluida,
  type Aula,
  type Trilha,
} from "@/lib/mocks/academy";
import { cn } from "@/lib/utils";

export interface TelaAulaProps {
  trilha: Trilha;
  alunoNome: string;
  contaNome: string;
  onVoltar: () => void;
  onAbrirQuiz: () => void;
}

/** Circulo do numero da aula: concluida (verde) · atual (azul) · pendente (cinza). */
const MARCA: Record<Aula["estado"], string> = {
  concluida: "bg-sucesso/15 text-sucesso",
  atual: "bg-primario text-sobre-solido",
  pendente: "bg-borda text-txt-muted",
};

/**
 * Tela de aula (prototipo: acadAula) — player 16:9 (placeholder, sem video real),
 * materiais para baixar, quiz da trilha e, quando a trilha termina, o certificado
 * com o selo do anel orbital.
 */
export function TelaAula({ trilha, alunoNome, contaNome, onVoltar, onAbrirQuiz }: TelaAulaProps) {
  const { toast } = useToast();

  const [aulaN, setAulaN] = React.useState(() => aulaDeAbertura(trilha)?.n ?? 1);
  // Trilha sem aula publicada e possivel (a agencia ainda esta gravando): a tela
  // mostra o vazio em vez de quebrar.
  const aula = trilha.aulas.find((a) => a.n === aulaN) ?? trilha.aulas.at(0);
  const concluida = trilhaConcluida(trilha);

  function selecionar(escolhida: Aula) {
    setAulaN(escolhida.n);
    toast(`Aula ${escolhida.n} · ${escolhida.titulo}`, "primario");
  }

  return (
    <div className="motion-safe:animate-rise">
      <Botao
        variante="fantasma"
        tamanho="sm"
        onClick={onVoltar}
        className="mb-3.5 -ml-2 px-2 text-[13px] text-primario hover:bg-transparent hover:text-ciano"
      >
        <ArrowLeft strokeWidth={1.5} aria-hidden="true" />
        Todas as trilhas
      </Botao>

      <h1 className="mb-[18px] font-display text-[26px] font-bold text-txt-primary">
        {trilha.titulo}
      </h1>

      {!aula ? (
        <Card className="flex flex-col items-center gap-4 px-8 py-14 text-center">
          <AnelOrbital tamanho={64}>
            <span className="text-[22px]">🛰️</span>
          </AnelOrbital>
          <p className="max-w-sm text-[13px] leading-relaxed text-txt-muted">
            As aulas desta trilha ainda estão em gravação. Assim que a Orbital publicar a
            primeira, ela aparece aqui.
          </p>
        </Card>
      ) : (
      <div className="grid items-start gap-4 lg:grid-cols-[1.8fr_1fr]">
        <div className="min-w-0">
          {/* Player: placeholder — nao ha video real no MVP. */}
          <button
            type="button"
            onClick={() => toast(`Reproduzindo a aula ${aula.n} · ${aula.titulo}`, "primario")}
            aria-label={`Assistir à aula ${aula.n}: ${aula.titulo}`}
            className="flex aspect-video w-full cursor-pointer items-center justify-center rounded-card border border-borda-2 transition-colors duration-150 ease-out hover:border-primario/50"
            style={{ background: "linear-gradient(135deg, var(--bg-elevated), var(--bg-deep))" }}
          >
            <span className="flex size-[62px] items-center justify-center rounded-pill bg-primario/90 pl-[5px]">
              <Play className="size-6 text-sobre-solido" fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
            </span>
          </button>

          <div className="mt-3.5 flex items-baseline justify-between gap-4">
            <h2 className="text-[16px] font-semibold text-txt-primary">
              Aula {aula.n} · {aula.titulo}
            </h2>
            <span className="tabular shrink-0 text-[12px] text-txt-muted">{aula.duracao}</span>
          </div>

          <Card className="mt-3.5 p-4">
            <LabelCaps className="mb-2.5 block">Materiais complementares</LabelCaps>
            <div className="flex flex-wrap gap-2">
              {trilha.materiais.map((material) => (
                <button
                  key={material.titulo}
                  type="button"
                  onClick={() => toast(`Baixando "${material.titulo}"`, "sucesso")}
                  className="flex cursor-pointer items-center gap-[7px] rounded-controle border border-borda-2 bg-elevated px-3.5 py-2 text-[12px] text-txt-soft transition-colors duration-150 ease-out hover:border-primario/50 hover:text-txt-primary"
                >
                  {material.tipo === "pdf" ? (
                    <FileText className="size-4" strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Link2 className="size-4" strokeWidth={1.5} aria-hidden="true" />
                  )}
                  {material.titulo}
                  {material.tipo === "pdf" && " (PDF)"}
                </button>
              ))}
            </div>
          </Card>

          {concluida ? (
            <Card className="mt-3.5 flex items-center gap-4 border-sucesso/35 bg-sucesso/8 p-4">
              <AnelOrbital tamanho={44}>
                <Check className="size-5 text-sucesso" strokeWidth={1.5} aria-hidden="true" />
              </AnelOrbital>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-txt-primary">Certificado emitido</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-txt-muted">
                  {alunoNome} concluiu &ldquo;{trilha.titulo}&rdquo; · {contaNome}
                  {trilha.concluidaEm ? ` · ${trilha.concluidaEm}` : ""}
                </p>
              </div>
              <Botao
                variante="secundario"
                onClick={() => toast("Baixando seu certificado", "sucesso")}
              >
                <Download strokeWidth={1.5} aria-hidden="true" />
                Baixar certificado
              </Botao>
            </Card>
          ) : (
            <Botao
              variante="secundario"
              onClick={onAbrirQuiz}
              className="mt-3.5 border-primario font-semibold text-primario hover:border-primario hover:bg-primario/10"
            >
              Fazer o quiz da trilha
            </Botao>
          )}
        </div>

        <div className="overflow-hidden rounded-card border border-borda bg-surface">
          <div className="border-b border-borda px-4 py-3.5">
            <p className="text-[13px] font-semibold text-txt-primary">{resumoDaTrilha(trilha)}</p>
            <div
              className="mt-2.5 h-[5px] overflow-hidden rounded-pill bg-borda"
              role="progressbar"
              aria-valuenow={trilha.progresso}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progresso da trilha"
            >
              <div
                className="h-full rounded-pill"
                style={{ width: `${trilha.progresso}%`, background: BARRA_PROGRESSO }}
              />
            </div>
          </div>

          <ul>
            {trilha.aulas.map((item) => (
              <li key={item.n}>
                <button
                  type="button"
                  onClick={() => selecionar(item)}
                  aria-current={item.n === aula.n ? "true" : undefined}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.5 border-b border-hairline px-4 py-2.75 text-left transition-colors duration-150 ease-out hover:bg-elevated",
                    item.n === aula.n && "bg-primario/8",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-[22px] shrink-0 items-center justify-center rounded-pill text-[10.5px] font-semibold",
                      MARCA[item.estado],
                    )}
                  >
                    {item.estado === "concluida" ? (
                      <Check className="size-3" strokeWidth={2} />
                    ) : (
                      item.n
                    )}
                  </span>
                  <span className="flex-1 text-[12.5px] leading-[1.35] text-txt-soft">
                    {item.titulo}
                  </span>
                  <span className="tabular shrink-0 text-[10.5px] text-txt-muted">
                    {item.duracao}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      )}
    </div>
  );
}
