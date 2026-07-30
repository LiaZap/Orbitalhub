import { describe, expect, it } from "vitest";

import {
  ACENTO_LUM_MAX,
  acentoAceito,
  acentoValido,
  contrasteTexto,
  derivarHover,
  ehHexValido,
  escurecerAcento,
  normalizarAcento,
  sidebarValido,
} from "@/lib/tema/paletas";

const HEX = /^#[0-9a-f]{6}$/;

/** Luminância relativa WCAG (mesma fórmula de paletas.ts, para AFERIR o contraste real). */
function lum(hex: string): number {
  const canal = (i: number) => {
    const s = parseInt(hex.slice(i, i + 2), 16) / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
}

/** Razão de contraste WCAG entre duas cores (>= 4.5 = AA para texto normal). */
function razao(a: string, b: string): number {
  const la = lum(a);
  const lb = lum(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/** Amostra do espaço de cor + os casos que a revisão adversarial derrubou. */
function amostraDeCores(): string[] {
  const h2 = (n: number) => n.toString(16).padStart(2, "0");
  const cores: string[] = [];
  for (let r = 0; r <= 255; r += 51)
    for (let g = 0; g <= 255; g += 51)
      for (let b = 0; b <= 255; b += 51) cores.push(`#${h2(r)}${h2(g)}${h2(b)}`);
  // Casos limítrofes reais do review (falhavam em ~4.2–4.3:1 antes do fix).
  cores.push("#cc4466", "#777777", "#767676", "#2e6be6", "#0d7d72", "#c0344a", "#7a7a7a");
  return cores;
}

describe("validação do acento (whitelist + cor livre, sem vazar protótipo)", () => {
  it("aceita preset OU hex #rrggbb", () => {
    expect(acentoAceito("teal")).toBe(true);
    expect(acentoAceito("#ff8800")).toBe(true);
    expect(acentoValido("azul")).toBe(true);
    expect(sidebarValido("grafite")).toBe(true);
  });

  it("rejeita props herdadas e lixo", () => {
    for (const mau of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
      expect(acentoAceito(mau)).toBe(false);
      expect(acentoValido(mau)).toBe(false);
      expect(sidebarValido(mau)).toBe(false);
    }
    expect(ehHexValido("#fff")).toBe(false); // 3 dígitos não
    expect(ehHexValido("red")).toBe(false);
    expect(ehHexValido("#zzzzzz")).toBe(false);
    expect(ehHexValido("#ff8800; color:red")).toBe(false); // anti-injeção em CSS inline
    expect(acentoAceito(123)).toBe(false);
    expect(acentoAceito(null)).toBe(false);
  });
});

describe("contrasteTexto — AA de VERDADE (>= 4.5:1) sobre acento livre", () => {
  it("cor CLARA recebe texto escuro; cor ESCURA recebe branco", () => {
    expect(contrasteTexto("#ffffff")).toBe("#000000");
    expect(contrasteTexto("#ff8800")).toBe("#000000");
    expect(contrasteTexto("#000000")).toBe("#ffffff");
    expect(contrasteTexto("#101820")).toBe("#ffffff");
    expect(contrasteTexto("#2e6be6")).toBe("#ffffff"); // azul da marca = texto branco
  });

  it("o texto escolhido passa AA para QUALQUER cor (repouso E hover)", () => {
    for (const cor of amostraDeCores()) {
      const texto = contrasteTexto(cor);
      // repouso: texto sobre o acento
      expect(razao(texto, cor), `repouso ${cor} texto ${texto}`).toBeGreaterThanOrEqual(4.5);
      // hover: o fundo vira derivarHover(cor) mas o texto continua o mesmo
      expect(razao(texto, derivarHover(cor)), `hover ${cor} texto ${texto}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("escurecerAcento / normalizarAcento — acento livre sempre escuro", () => {
  it("qualquer cor livre vira escura o bastante p/ texto BRANCO AA (repouso E hover)", () => {
    for (const cor of amostraDeCores()) {
      const escuro = escurecerAcento(cor);
      expect(escuro, cor).toMatch(HEX);
      expect(lum(escuro), `lum ${cor}->${escuro}`).toBeLessThanOrEqual(ACENTO_LUM_MAX + 1e-6);
      // acento sempre escuro => texto branco, e branco passa AA no repouso e no hover
      expect(contrasteTexto(escuro)).toBe("#ffffff");
      expect(razao("#ffffff", escuro), `repouso ${escuro}`).toBeGreaterThanOrEqual(4.5);
      expect(razao("#ffffff", derivarHover(escuro)), `hover ${escuro}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("cor já escura passa inalterada; preset passa direto (não é hex)", () => {
    expect(escurecerAcento("#0d1a16")).toBe("#0d1a16"); // já abaixo do teto
    expect(normalizarAcento("teal")).toBe("teal");
    expect(normalizarAcento("azul")).toBe("azul");
    expect(ehHexValido(normalizarAcento("#ffee00"))).toBe(true); // amarelo claro -> hex escuro
    expect(lum(normalizarAcento("#ffee00"))).toBeLessThanOrEqual(ACENTO_LUM_MAX + 1e-6);
  });
});

describe("derivarHover — hex válido que AFASTA do texto (sobe o contraste)", () => {
  it("acento escuro (texto branco) escurece no hover", () => {
    const h = derivarHover("#0d7d72");
    expect(h).toMatch(HEX);
    expect(lum(h)).toBeLessThan(lum("#0d7d72")); // mais escuro = mais longe do branco
  });

  it("acento claro (texto preto) clareia no hover", () => {
    const h = derivarHover("#ffcc00");
    expect(h).toMatch(HEX);
    expect(lum(h)).toBeGreaterThan(lum("#ffcc00")); // mais claro = mais longe do preto
  });
});
