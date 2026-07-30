import * as React from "react";

/**
 * QR ilustrativo: grid determinístico do payload (não é um QR válido — o código
 * real vem do provedor). Preto-no-branco FIXO nos dois temas (tokens --qr-*),
 * senão o leitor do celular não consegue ler.
 */
export function QrPlaceholder({ seed }: { seed: string }) {
  const N = 21;
  const modulos = React.useMemo(() => {
    let h = 2166136261 >>> 0;
    for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const cel: boolean[] = [];
    for (let i = 0; i < N * N; i++) {
      // xorshift32 — bits bem espalhados; ~48% de preenchimento p/ parecer um QR.
      h ^= h << 13;
      h ^= h >>> 17;
      h ^= h << 5;
      h >>>= 0;
      cel.push((h & 0xff) < 122);
    }
    return cel;
  }, [seed]);

  return (
    <svg
      width={148}
      height={148}
      viewBox={`0 0 ${N} ${N}`}
      shapeRendering="crispEdges"
      aria-label="Código QR de pareamento"
    >
      <rect width={N} height={N} fill="var(--qr-fundo)" />
      {modulos.map((on, i) =>
        on ? <rect key={i} x={i % N} y={Math.floor(i / N)} width={1} height={1} fill="var(--qr-modulo)" /> : null,
      )}
      {/* âncoras dos 3 cantos, como num QR real */}
      {[[0, 0], [N - 7, 0], [0, N - 7]].map(([x, y], k) => (
        <g key={k}>
          <rect x={x} y={y} width={7} height={7} fill="var(--qr-fundo)" stroke="var(--qr-modulo)" strokeWidth={1} />
          <rect x={x! + 2} y={y! + 2} width={3} height={3} fill="var(--qr-modulo)" />
        </g>
      ))}
    </svg>
  );
}
