"use client";

import { Card, CardTitulo } from "@/components/ui/card";
import { COR_CANAL, participacaoPorCanal, type Canal } from "@/lib/mocks/vendas";

/**
 * Participação por canal em treemap (padrão "Transaction report" do Figma):
 * a ÁREA de cada bloco é proporcional à fatia do canal no faturamento.
 * Layout por flex-grow (share) — sem lib de treemap para 4 itens.
 * Texto fixo claro (fundos coloridos nos dois temas).
 */
export function TreemapCanais() {
  const canais = participacaoPorCanal();
  const [maior, ...resto] = canais; // maior ocupa a coluna esquerda inteira
  const pct = (s: number) => `${Math.round(s * 100)}%`;

  if (!maior) return null;

  return (
    <Card className="flex flex-col p-5 motion-safe:animate-rise" style={{ animationDelay: "300ms" }}>
      <CardTitulo>Participação por canal</CardTitulo>
      <p className="mt-0.5 text-[12px] text-txt-muted">Fatia de cada marketplace no faturamento</p>

      <div className="mt-4 flex gap-2" style={{ height: 250 }}>
        <Bloco canal={maior.canal} share={maior.share} delta={maior.delta} texto={pct(maior.share)} grande />

        <div className="flex flex-1 flex-col gap-2" style={{ flexGrow: 1 - maior.share }}>
          {resto.map((c) => (
            <Bloco key={c.canal} canal={c.canal} share={c.share} delta={c.delta} texto={pct(c.share)} />
          ))}
        </div>
      </div>
    </Card>
  );
}

function Bloco({
  canal,
  share,
  delta,
  texto,
  grande = false,
}: {
  canal: Canal;
  share: number;
  delta: string;
  texto: string;
  grande?: boolean;
}) {
  const sobe = delta.startsWith("+");
  const pill = (
    <span className="shrink-0 rounded-pill bg-deep/25 px-1.5 py-0.5 text-[10.5px] font-semibold text-sobre-solido">
      {sobe ? "▲" : "▼"} {delta}
    </span>
  );

  // Bloco grande espalha (nome no topo, valor grande embaixo); pequenos empilham
  // no topo para o % nunca ser cortado quando a fatia e fina.
  if (grande) {
    return (
      <div
        className="flex min-h-0 flex-col justify-between overflow-hidden rounded-card p-3.5"
        style={{ background: COR_CANAL[canal], flexGrow: share, flexBasis: 0 }}
      >
        <span className="text-[12.5px] font-semibold text-sobre-solido">{canal}</span>
        <div className="flex items-end justify-between gap-2">
          <span className="tabular font-display text-[30px] font-bold text-sobre-solido">{texto}</span>
          {pill}
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex min-h-0 items-center gap-2 overflow-hidden rounded-card px-3.5 py-2"
      style={{ background: COR_CANAL[canal], flexGrow: share, flexBasis: 0 }}
    >
      <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-sobre-solido">{canal}</span>
      <span className="tabular font-display text-[18px] font-bold text-sobre-solido">{texto}</span>
      {pill}
    </div>
  );
}
