"use client";

import * as React from "react";

import { useSessao } from "@/components/providers/sessao-provider";
import { SeletorTema } from "@/components/seletor-tema";
import { Card, CardDescricao, CardTitulo } from "@/components/ui/card";
import { temPermissao } from "@/lib/auth/permissoes";
import { resetarTemaDonoAction, salvarTemaDonoAction } from "@/lib/actions/tema";
import type { TemaConta } from "@/lib/db/queries/tema";
import type {
  Integracao,
  RegistroAuditoria,
  UsuarioConta,
} from "@/lib/mocks/configuracoes";
import { cn } from "@/lib/utils";
import { AbaIntegracoes } from "./aba-integracoes";
import { AbaUsuarios } from "./aba-usuarios";
import { AbaWhiteLabel } from "./aba-white-label";

export interface ConfiguracoesClienteProps {
  usuariosIniciais: readonly UsuarioConta[];
  auditoriaInicial: readonly RegistroAuditoria[];
  integracoesIniciais: readonly Integracao[];
  temaInicial: TemaConta;
}

type Aba = "usuarios" | "integracoes" | "aparencia" | "white-label";

const ABAS: readonly { id: Aba; rotulo: string }[] = [
  { id: "usuarios", rotulo: "Usuários & Permissões" },
  { id: "integracoes", rotulo: "Integrações" },
  { id: "aparencia", rotulo: "Aparência" },
  { id: "white-label", rotulo: "White-label" },
];

/** Aba do DONO: personaliza a aparência da PRÓPRIA conta (override sobre a agência). */
function AbaAparencia({ tema }: { tema: TemaConta }) {
  const temOverride = tema.acentoDono !== null || tema.sidebarDono !== null;
  return (
    <Card className="max-w-[560px] p-5">
      <CardTitulo>Aparência do portal</CardTitulo>
      <CardDescricao className="mt-1 mb-4">
        Escolha a cor de acento e o fundo da barra lateral da sua conta.
        {temOverride
          ? " Você está usando uma personalização própria."
          : " Está usando o padrão definido pela agência."}
      </CardDescricao>
      <SeletorTema
        acentoInicial={tema.acento}
        sidebarInicial={tema.sidebar}
        onSalvar={salvarTemaDonoAction}
        onResetar={resetarTemaDonoAction}
      />
    </Card>
  );
}

/**
 * Configuracoes — 3 abas.
 *
 * RBAC: SO O DONO. A page do servidor ja barrou o acesso; o guard abaixo e a
 * rede de seguranca da UI para a troca de persona do segmented "VER COMO" da
 * topbar, que troca o papel em RUNTIME sem recarregar a pagina.
 */
export function ConfiguracoesCliente({
  usuariosIniciais,
  auditoriaInicial,
  integracoesIniciais,
  temaInicial,
}: ConfiguracoesClienteProps) {
  const { sessao } = useSessao();
  const [aba, setAba] = React.useState<Aba>("usuarios");

  if (!temPermissao(sessao, "configuracoes:ver")) return null;

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7">
      <header className="motion-safe:animate-rise">
        <h1 className="font-display text-[32px] font-bold text-txt-primary">Configurações</h1>
        <p className="mt-1 text-[13px] text-txt-muted">
          Usuários, permissões e integrações da {sessao.conta.nome}
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Seções das configurações"
        className="mt-4.5 mb-5 flex gap-1.5 border-b border-borda"
      >
        {ABAS.map((item) => {
          const ativa = aba === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`aba-${item.id}`}
              aria-selected={ativa}
              aria-controls={`painel-${item.id}`}
              onClick={() => setAba(item.id)}
              className={cn(
                "-mb-px cursor-pointer border-b-2 px-3.5 py-2.5 text-[13px] transition-colors duration-150 ease-out",
                "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
                ativa
                  ? "border-primario font-semibold text-txt-primary"
                  : "border-transparent text-txt-muted hover:text-txt-primary",
              )}
            >
              {item.rotulo}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`painel-${aba}`}
        aria-labelledby={`aba-${aba}`}
        className="motion-safe:animate-rise"
      >
        {aba === "usuarios" && (
          <AbaUsuarios
            usuariosIniciais={usuariosIniciais}
            auditoriaInicial={auditoriaInicial}
          />
        )}
        {aba === "integracoes" && <AbaIntegracoes integracoesIniciais={integracoesIniciais} />}
        {aba === "aparencia" && <AbaAparencia tema={temaInicial} />}
        {aba === "white-label" && <AbaWhiteLabel />}
      </div>
    </div>
  );
}
