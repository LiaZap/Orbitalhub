"use client";

import * as React from "react";
import { Check, Pencil, Plus } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { alternarModuloPlanoAction, salvarPrecoPlanoAction } from "@/lib/actions/central";
import { moeda } from "@/lib/mocks/cobrancas";
import { MODULOS_HUB, contasNoPlano, type ContaCliente, type PlanoHub } from "@/lib/mocks/central";
import { cn } from "@/lib/utils";

/** Copia editavel de um plano (preco e modulos mudam em runtime nesta tela). */
interface PlanoEditavel {
  id: string;
  nome: string;
  preco: number;
  modulos: string[];
}

/**
 * Central Orbital · Planos do HUB. Os 3 planos (central.ts) em cards: preco
 * editavel inline (clique -> input -> Enter/OK), modulos toggaveis por plano e
 * "MRR deste plano" = preco * contas naquele plano, recalculado ao vivo.
 *
 * Guarda de papel no cliente (auth mockada devolve o Dono): fora do papel
 * "orbital" o Shell ja redirecionou p/ /painel. Quando o login real existir,
 * getSessao devolve o papel e a page pode guardar no servidor.
 */
export function PlanosCliente({
  planosIniciais,
  contasClientes,
}: {
  planosIniciais: readonly PlanoHub[];
  contasClientes: readonly ContaCliente[];
}) {
  const { papel } = useSessao();
  const { toast } = useToast();

  const [planos, setPlanos] = React.useState<PlanoEditavel[]>(() =>
    planosIniciais.map((p) => ({ ...p, modulos: [...p.modulos] })),
  );
  const [editando, setEditando] = React.useState<string | null>(null);
  const [precoTexto, setPrecoTexto] = React.useState("");

  if (papel !== "orbital") return null;

  function abrirEdicao(plano: PlanoEditavel) {
    setEditando(plano.id);
    setPrecoTexto(String(plano.preco));
  }

  async function salvarPreco(plano: PlanoEditavel) {
    const valor = Number(precoTexto.replace(/\D/g, ""));
    if (!valor) {
      toast("Informe um preço válido", "atencao");
      return;
    }
    const anterior = plano.preco;
    setPlanos((atuais) => atuais.map((p) => (p.id === plano.id ? { ...p, preco: valor } : p)));
    setEditando(null);
    toast(`Preço do plano ${plano.nome} atualizado · MRR recalculado`, "sucesso");
    const r = await salvarPrecoPlanoAction(plano.id, valor);
    if (!r.ok) {
      setPlanos((atuais) => atuais.map((p) => (p.id === plano.id ? { ...p, preco: anterior } : p)));
      toast(r.aviso ?? "Não foi possível salvar o preço. Tente de novo.", "erro");
    }
  }

  async function alternarModulo(plano: PlanoEditavel, modulo: string) {
    const ativo = plano.modulos.includes(modulo);
    const proximos = ativo ? plano.modulos.filter((m) => m !== modulo) : [...plano.modulos, modulo];
    setPlanos((atuais) => atuais.map((p) => (p.id === plano.id ? { ...p, modulos: proximos } : p)));
    toast(
      `Módulo "${modulo}" ${ativo ? "removido do" : "incluído no"} plano ${plano.nome}`,
      "primario",
    );
    const r = await alternarModuloPlanoAction(plano.id, modulo);
    if (!r.ok) {
      setPlanos((atuais) => atuais.map((p) => (p.id === plano.id ? { ...p, modulos: plano.modulos } : p)));
      toast(r.aviso ?? "Não foi possível salvar o módulo. Tente de novo.", "erro");
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7">
      <header className="mb-5 motion-safe:animate-rise">
        <h1 className="font-display text-[32px] font-bold text-txt-primary">Planos do HUB</h1>
        <p className="mt-1 text-[13px] text-txt-muted">
          Preços e módulos de cada plano · clique no preço para editar · na tela
          Contas, clique no plano da conta para trocar
        </p>
      </header>

      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(300px,1fr))]">
        {planos.map((plano, i) => {
          const contas = contasNoPlano(contasClientes, plano.nome);
          const emEdicao = editando === plano.id;
          const destaque = i === 1;

          return (
            <div
              key={plano.id}
              className={cn(
                "rounded-card border bg-surface p-5 motion-safe:animate-rise",
                destaque ? "border-primario/45" : "border-borda",
              )}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-[18px] font-bold text-txt-primary">
                  {plano.nome}
                </h2>
                <Badge tom={contas ? "sucesso" : "neutro"}>
                  {contas} {contas === 1 ? "conta" : "contas"}
                </Badge>
              </div>

              <div className="mt-2.5 mb-0.5 flex items-baseline gap-1.5">
                {emEdicao ? (
                  <>
                    <Input
                      autoFocus
                      inputMode="numeric"
                      aria-label={`Novo preço do plano ${plano.nome}`}
                      value={precoTexto}
                      onChange={(e) => setPrecoTexto(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") salvarPreco(plano);
                        if (e.key === "Escape") setEditando(null);
                      }}
                      className="h-9 w-[130px] font-display text-[18px] font-bold tabular-nums"
                    />
                    <Botao tamanho="sm" onClick={() => salvarPreco(plano)}>
                      OK
                    </Botao>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => abrirEdicao(plano)}
                    aria-label={`Editar preço do plano ${plano.nome}`}
                    className="flex cursor-pointer items-baseline gap-1.5 rounded-controle px-1 py-0.5 text-txt-primary transition-colors hover:bg-elevated focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2"
                  >
                    <span className="font-display text-[30px] font-bold tabular-nums">
                      {moeda(plano.preco)}
                    </span>
                    <span className="text-[12px] text-txt-muted">/mês</span>
                    <Pencil
                      size={12}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="self-center text-txt-muted"
                    />
                  </button>
                )}
              </div>

              <p className="mb-3.5 text-[11.5px] font-semibold text-sucesso">
                MRR deste plano: {moeda(plano.preco * contas)}
              </p>

              <p className="mb-2 text-[10.5px] font-medium tracking-[0.05em] text-txt-muted uppercase">
                Módulos incluídos · toque para ligar/desligar
              </p>
              <div className="flex flex-wrap gap-1.5">
                {MODULOS_HUB.map((modulo) => {
                  const ativo = plano.modulos.includes(modulo);
                  return (
                    <button
                      key={modulo}
                      type="button"
                      aria-pressed={ativo}
                      onClick={() => alternarModulo(plano, modulo)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1 rounded-pill border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors",
                        "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
                        ativo
                          ? "border-primario/45 bg-primario/15 text-violet-soft"
                          : "border-borda bg-deep text-txt-faint hover:border-borda-3",
                      )}
                    >
                      {ativo ? (
                        <Check size={11} strokeWidth={1.5} aria-hidden="true" />
                      ) : (
                        <Plus size={11} strokeWidth={1.5} aria-hidden="true" />
                      )}
                      {modulo}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
