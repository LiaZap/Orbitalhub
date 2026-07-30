import { describe, expect, it } from "vitest";

import {
  modulosVisiveis,
  temPermissao,
  usaCentralOrbital,
  type Papel,
} from "@/lib/auth/permissoes";

const conta = { contaId: "conta-merlos" };
const sessao = (papel: Papel) => ({ papel, ...conta });

/**
 * RBAC e regra NAO NEGOCIAVEL (docs/rbac.md): cada papel e negado no que nao pode.
 * Estes testes travam a matriz — a sidebar e as server actions leem da mesma fonte.
 */
describe("RBAC — modulos ocultos por papel", () => {
  it("Dono ve todos os modulos do portal", () => {
    const visiveis = modulosVisiveis("dono");
    for (const modulo of [
      "painel",
      "conversas",
      "funil",
      "cobrancas",
      "anuncios",
      "vendas",
      "financeiro",
      "equipe",
      "agenda",
      "criativos",
      "processos",
      "academy",
      "configuracoes",
    ] as const) {
      expect(visiveis).toContain(modulo);
    }
  });

  it("Gestor NAO ve Vendas, Financeiro, Cobrancas, Anuncios nem Configuracoes", () => {
    const visiveis = modulosVisiveis("gestor");
    expect(visiveis).not.toContain("vendas");
    expect(visiveis).not.toContain("financeiro");
    expect(visiveis).not.toContain("cobrancas");
    expect(visiveis).not.toContain("anuncios");
    expect(visiveis).not.toContain("configuracoes");

    expect(visiveis).toContain("painel");
    expect(visiveis).toContain("conversas");
    expect(visiveis).toContain("funil");
    expect(visiveis).toContain("criativos");
  });

  it("Gestor tem acesso TOTAL a Equipe & Desempenho (docs/rbac.md)", () => {
    expect(temPermissao(sessao("gestor"), "equipe:ver")).toBe(true);
    expect(temPermissao(sessao("gestor"), "equipe:editar")).toBe(true);
  });

  it("Vendedor so ve Painel, Conversas, Agenda e Academy", () => {
    expect([...modulosVisiveis("vendedor")].sort()).toEqual(
      ["academy", "agenda", "conversas", "painel"].sort(),
    );
  });

  it("Equipe Orbital usa a Central Orbital, nao o portal do cliente", () => {
    expect(usaCentralOrbital("orbital")).toBe(true);
    expect(usaCentralOrbital("dono")).toBe(false);

    const visiveis = modulosVisiveis("orbital");
    expect(visiveis).toContain("central-contas");
    expect(visiveis).not.toContain("painel");
  });
});

describe("RBAC — aprovacao de criativos", () => {
  it("SO o Dono aprova criativo", () => {
    expect(temPermissao(sessao("dono"), "criativos:aprovar")).toBe(true);
    expect(temPermissao(sessao("gestor"), "criativos:aprovar")).toBe(false);
    expect(temPermissao(sessao("vendedor"), "criativos:aprovar")).toBe(false);
  });

  it("Gestor ve e edita criativo, mas nao aprova", () => {
    expect(temPermissao(sessao("gestor"), "criativos:ver")).toBe(true);
    expect(temPermissao(sessao("gestor"), "criativos:editar")).toBe(true);
    expect(temPermissao(sessao("gestor"), "criativos:aprovar")).toBe(false);
  });
});

describe("RBAC — negacao por modulo", () => {
  it("Vendedor nao acessa Financeiro nem Configuracoes", () => {
    expect(temPermissao(sessao("vendedor"), "financeiro:ver")).toBe(false);
    expect(temPermissao(sessao("vendedor"), "configuracoes:ver")).toBe(false);
  });

  it("Gestor nao cria cobranca", () => {
    expect(temPermissao(sessao("gestor"), "cobrancas:criar")).toBe(false);
  });

  it("sessao nula nao tem permissao alguma", () => {
    expect(temPermissao(null, "painel:ver")).toBe(false);
  });

  it("papel desconhecido NEGA em vez de lancar excecao", () => {
    const adulterada = { papel: "invasor" as Papel, contaId: "conta-x" };
    expect(() => temPermissao(adulterada, "financeiro:ver")).not.toThrow();
    expect(temPermissao(adulterada, "financeiro:ver")).toBe(false);
    expect(modulosVisiveis("invasor" as Papel)).toEqual([]);
  });
});
