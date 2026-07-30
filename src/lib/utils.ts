import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * O tailwind-merge padrao so conhece a escala nativa do Tailwind. Sem registrar
 * os tokens do projeto, `cn("rounded-card", "rounded-controle")` deixaria AS DUAS
 * classes no DOM (vence a ultima do CSS, nao a ultima do cn) — conflito silencioso.
 * Aqui ensinamos os grupos customizados de radius e de cor.
 */
const RADIUS = ["card", "controle", "modal", "pill", "frame"];

const CORES = [
  "deep",
  "surface",
  "elevated",
  "txt-primary",
  "txt-soft",
  "txt-muted",
  "txt-faint",
  "violet-soft",
  "bubble-out",
  "borda",
  "borda-2",
  "borda-3",
  "borda-4",
  "hairline",
  "hairline-faint",
  "kanban",
  "primario",
  "primario-hover",
  "ciano",
  "sucesso",
  "sucesso-texto",
  "atencao",
  "erro",
  "sobre-solido",
];

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      rounded: [{ rounded: RADIUS }],
      "bg-color": [{ bg: CORES }],
      "text-color": [{ text: CORES }],
      "border-color": [{ border: CORES }],
      "outline-color": [{ outline: CORES }],
    },
  },
});

/** Combina classes Tailwind resolvendo conflitos (inclusive os tokens do projeto). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
