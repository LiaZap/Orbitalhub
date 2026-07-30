/**
 * Gradientes SVG definidos UMA unica vez em um SVG 0x0 sempre montado
 * (design-system.md secao 4). Consumir via stroke="url(#ringG)" / fill="url(#areaG)".
 */
export function SvgDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <linearGradient id="ringG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--primario)" />
          <stop offset="100%" stopColor="var(--ciano)" />
        </linearGradient>
        <linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primario)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--primario)" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}
