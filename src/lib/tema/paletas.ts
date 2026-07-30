/**
 * White-label por tenant — paletas SANCIONADAS de acento e fundo da sidebar.
 * Fonte única: os pickers (agência + Dono) e a validação das actions leem daqui.
 * As CORES REAIS moram no CSS (globals.css, `data-acento`/`data-sidebar`);
 * aqui vive só a chave + o rótulo + uma amostra p/ o swatch. Nunca hex fora dos
 * tokens/CSS — o `swatch` é só a bolinha do seletor. Contraste AA garantido no CSS.
 */

export interface OpcaoTema {
  chave: string;
  label: string;
  /** Amostra do swatch no seletor (cor representativa). */
  swatch: string;
}

/** Acento (--primario) — cada um AA com texto branco. "azul" = padrão da marca. */
export const ACENTOS: readonly OpcaoTema[] = [
  { chave: "azul", label: "Azul Orbital", swatch: "#2e6be6" },
  { chave: "indigo", label: "Índigo", swatch: "#5145cd" },
  { chave: "teal", label: "Teal", swatch: "#0d7d72" },
  { chave: "violeta", label: "Violeta", swatch: "#6d3fc4" },
  { chave: "carmim", label: "Carmim", swatch: "#c0344a" },
];

/** Fundo da sidebar — "superficie" = padrão (segue o tema). */
export const SIDEBARS: readonly OpcaoTema[] = [
  { chave: "superficie", label: "Padrão", swatch: "#141829" },
  { chave: "azulado", label: "Azulado", swatch: "#0f1830" },
  { chave: "grafite", label: "Grafite", swatch: "#16171c" },
  { chave: "esverdeado", label: "Esverdeado", swatch: "#0d1a16" },
];

export const ACENTO_PADRAO = "azul";
export const SIDEBAR_PADRAO = "superficie";

const ACENTO_CHAVES = new Set(ACENTOS.map((o) => o.chave));
const SIDEBAR_CHAVES = new Set(SIDEBARS.map((o) => o.chave));

/** Whitelist real (Set, não `in` — evita props herdadas). */
export function acentoValido(chave: unknown): chave is string {
  return typeof chave === "string" && ACENTO_CHAVES.has(chave);
}
export function sidebarValido(chave: unknown): chave is string {
  return typeof chave === "string" && SIDEBAR_CHAVES.has(chave);
}

/* ==========================================================================
   COR DE ACENTO LIVRE — o Dono escolhe qualquer cor (input[type=color]).
   O valor gravado é a CHAVE de um preset OU um hex `#rrggbb`. As helpers
   abaixo derivam hover + cor de texto AA em runtime (o CSS só cobre presets).
   ========================================================================== */

/** `#rrggbb` — exatamente o que o <input type="color"> devolve. */
const HEX = /^#[0-9a-fA-F]{6}$/;

export function ehHexValido(v: unknown): v is string {
  return typeof v === "string" && HEX.test(v);
}

/** Acento aceito = preset sancionado OU cor livre. Usado no boundary das actions. */
export function acentoAceito(v: unknown): v is string {
  return acentoValido(v) || ehHexValido(v);
}

function canal(hex: string, i: number): number {
  return parseInt(hex.slice(i, i + 2), 16);
}

function linear(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** Luminância relativa WCAG (0..1) a partir de canais 0..255. */
function luminanciaRGB(r: number, g: number, b: number): number {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

function luminancia(hex: string): number {
  return luminanciaRGB(canal(hex, 1), canal(hex, 3), canal(hex, 5));
}

/**
 * Teto de luminância do acento LIVRE. Acento sempre escuro → texto branco AA
 * (branco sobre L=0.16 ≈ 5:1) e visual coerente com o layout (nada estourado).
 */
export const ACENTO_LUM_MAX = 0.16;

/** Escurece um hex preservando matiz/saturação até luminância <= alvo. Já escuro = inalterado. */
export function escurecerAcento(hex: string, alvo: number = ACENTO_LUM_MAX): string {
  const r = canal(hex, 1);
  const g = canal(hex, 3);
  const b = canal(hex, 5);
  if (luminanciaRGB(r, g, b) <= alvo) return hex;
  // Escala os canais por k (preserva matiz/saturação; luminância é monótona em k).
  // Avalia a luminância JÁ ARREDONDADA (o hex de saída) — garante que o resultado
  // real, não o valor contínuo, fica <= alvo (senão o round pode estourar o teto).
  const lumArredondada = (k: number) =>
    luminanciaRGB(Math.round(r * k), Math.round(g * k), Math.round(b * k));
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (lumArredondada(mid) > alvo) hi = mid;
    else lo = mid;
  }
  const h2 = (n: number) => Math.round(n * lo).toString(16).padStart(2, "0");
  return `#${h2(r)}${h2(g)}${h2(b)}`;
}

/**
 * Normaliza o acento antes de aplicar/gravar: preset passa direto; cor livre é
 * ESCURECIDA ao teto (o Dono não consegue deixar o layout claro/ilegível).
 */
export function normalizarAcento(chave: string): string {
  return ehHexValido(chave) ? escurecerAcento(chave) : chave;
}

/**
 * Texto legível sobre um acento livre: BRANCO ou PRETO — o de maior contraste.
 * Preto PURO (não #0b0e1a) de propósito: a decisão compara contra preto puro, e
 * devolver uma cor mais clara derrubaria o contraste REAL abaixo de 4.5:1 numa
 * faixa de acentos de tom médio. Com #000000 o pior caso (crossover) é 4.58:1 —
 * AA garantido para QUALQUER cor que o Dono escolha.
 */
export function contrasteTexto(hex: string): string {
  const L = luminancia(hex);
  const contrasteBranco = 1.05 / (L + 0.05);
  const contrastePreto = (L + 0.05) / 0.05;
  return contrasteBranco >= contrastePreto ? "#ffffff" : "#000000";
}

/**
 * Hover do acento livre: AFASTA da cor do texto (escurece acento de texto branco;
 * clareia acento de texto preto). Assim o contraste no hover fica >= o do repouso
 * — o botão primário troca só o fundo (--primario-hover) e mantém o texto, então
 * aproximar fundo e texto quebraria o AA justamente no hover.
 */
export function derivarHover(hex: string): string {
  const p = 0.14;
  const alvo = contrasteTexto(hex) === "#ffffff" ? 0 : 255;
  const mix = (i: number) => Math.round(canal(hex, i) * (1 - p) + alvo * p);
  const h2 = (n: number) => n.toString(16).padStart(2, "0");
  return `#${h2(mix(1))}${h2(mix(3))}${h2(mix(5))}`;
}
