import { describe, expect, it } from "vitest";

import { matrizDoPapel, papelAposEditar } from "@/lib/mocks/configuracoes";

/**
 * SEGURANCA do editor de permissoes (regra autoritativa da server action):
 * um NAO-Dono NUNCA pode virar "Dono" por edicao — senao "Preset: Dono" + Salvar
 * criaria um 2o Dono indeletavel/irreversivel (escalonamento de privilegio).
 * Estes testes travam `papelAposEditar`, que a action `salvarPermissoesAction` usa.
 */
describe("papelAposEditar — não-Dono nunca vira Dono", () => {
  it("matriz IDÊNTICA à do Dono aplicada a não-Dono vira Personalizado", () => {
    expect(papelAposEditar("Vendedor", matrizDoPapel("dono"))).toBe("Personalizado");
    expect(papelAposEditar("Gestor", matrizDoPapel("dono"))).toBe("Personalizado");
    expect(papelAposEditar("Personalizado", matrizDoPapel("dono"))).toBe("Personalizado");
  });

  it("o Dono continua Dono mesmo aplicando a matriz de outro papel", () => {
    expect(papelAposEditar("Dono", matrizDoPapel("vendedor"))).toBe("Dono");
    expect(papelAposEditar("Dono", matrizDoPapel("gestor"))).toBe("Dono");
  });

  it("matriz de um preset conhecido devolve o rótulo do preset (não-Dono)", () => {
    expect(papelAposEditar("Vendedor", matrizDoPapel("gestor"))).toBe("Gestor");
    expect(papelAposEditar("Gestor", matrizDoPapel("vendedor"))).toBe("Vendedor");
  });

  it("matriz ajustada à mão (fora dos presets) vira Personalizado", () => {
    const m = matrizDoPapel("vendedor");
    m.vendas.ver = true; // Vendedor não tem Vendas — quebra o preset
    expect(papelAposEditar("Vendedor", m)).toBe("Personalizado");
  });
});
