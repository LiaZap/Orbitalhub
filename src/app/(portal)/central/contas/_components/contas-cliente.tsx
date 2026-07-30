"use client";

import * as React from "react";
import { UserPlus } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  alternarSuspensaoAction,
  criarContaClienteAction,
  trocarPlanoAction,
} from "@/lib/actions/central";
import { type ContaCliente, type PlanoHub } from "@/lib/mocks/central";
import { NICHOS, type Nicho } from "@/lib/nichos/presets";
import { cn } from "@/lib/utils";
import { ModalNovaConta, type NovaContaDados } from "./modal-nova-conta";

const moeda = (n: number) => `R$ ${n.toLocaleString("pt-BR")}`;

/** Órbita Completa e Enterprise ganham destaque; Essencial fica neutro. */
const planoEmDestaque = (plano: string) => plano !== "Essencial";

const rotuloSegmento = (segmento: string) =>
  NICHOS[segmento as Nicho]?.label ?? segmento;

export interface ContasClienteProps {
  contasIniciais: readonly ContaCliente[];
  suspensasIniciais: Record<string, boolean>;
  planosIniciais: readonly PlanoHub[];
}

/**
 * Contas de clientes (Central Orbital). Lista todas as contas do Hub, deixa
 * trocar o plano com um clique (o MRR muda na hora), acessar o portal de cada
 * cliente, suspender/reativar o acesso e criar uma nova conta.
 *
 * RBAC (docs/rbac.md): tela EXCLUSIVA do papel "orbital". A sessao mock devolve
 * sempre o Dono (getSessao), entao a guarda vive AQUI, no cliente — um redirect
 * no servidor por temPermissao entraria em loop com o Shell. Quando o login real
 * existir, getSessao devolve o papel e a page pode guardar no servidor.
 * O Shell ja redireciona todo nao-orbital de /central para /painel.
 */
export function ContasCliente({
  contasIniciais,
  suspensasIniciais,
  planosIniciais,
}: ContasClienteProps) {
  const { papel } = useSessao();
  const { toast } = useToast();

  const [contas, setContas] = React.useState<ContaCliente[]>(() =>
    contasIniciais.map((c) => ({ ...c })),
  );
  const [suspensas, setSuspensas] = React.useState<Record<string, boolean>>({ ...suspensasIniciais });
  const [modalAberto, setModalAberto] = React.useState(false);

  if (papel !== "orbital") return null;

  async function trocarPlano(conta: ContaCliente) {
    const idx = planosIniciais.findIndex((p) => p.nome === conta.plano);
    const proximo = planosIniciais[(idx + 1) % planosIniciais.length];
    if (!proximo) return;
    const anterior = { plano: conta.plano, mrr: conta.mrr };
    setContas((atuais) =>
      atuais.map((c) =>
        c.id === conta.id ? { ...c, plano: proximo.nome, mrr: proximo.preco } : c,
      ),
    );
    toast(
      `${conta.nome} movida para o plano ${proximo.nome} · ${moeda(proximo.preco)}/mês`,
      "primario",
    );
    const r = await trocarPlanoAction(conta.id);
    if (!r.ok) {
      setContas((atuais) =>
        atuais.map((c) => (c.id === conta.id ? { ...c, ...anterior } : c)),
      );
      toast(r.aviso ?? "Não foi possível trocar o plano. Tente de novo.", "erro");
      return;
    }
    // Reconcilia com o plano/mrr AUTORITATIVOS do servidor (o preço vem de
    // central_planos e pode ter mudado desde o page load).
    if (r.plano && typeof r.mrr === "number") {
      setContas((atuais) =>
        atuais.map((c) => (c.id === conta.id ? { ...c, plano: r.plano!, mrr: r.mrr! } : c)),
      );
    }
  }

  function acessar(conta: ContaCliente) {
    toast(`Entrando em ${conta.nome} como Dono da conta`, "primario");
  }

  async function alternarSuspensao(conta: ContaCliente) {
    const suspensa = Boolean(suspensas[conta.id]);
    const novo = !suspensa;
    setSuspensas((atuais) => ({ ...atuais, [conta.id]: novo }));
    toast(
      suspensa
        ? `${conta.nome} reativada`
        : `${conta.nome} suspensa · o acesso dos usuários foi pausado`,
      suspensa ? "sucesso" : "atencao",
    );
    const r = await alternarSuspensaoAction(conta.id, novo);
    if (!r.ok) {
      setSuspensas((atuais) => ({ ...atuais, [conta.id]: suspensa }));
      toast(r.aviso ?? "Não foi possível atualizar o acesso. Tente de novo.", "erro");
    }
  }

  async function criarConta(dados: NovaContaDados) {
    const r = await criarContaClienteAction(dados);
    if (!r.ok || !r.conta) {
      toast(r.aviso ?? "Não foi possível criar a conta. Tente de novo.", "erro");
      return;
    }
    setContas((atuais) => [...atuais, r.conta!]);
    setModalAberto(false);
    toast(
      `${r.conta.nome} criada com o preset ${rotuloSegmento(dados.segmento)} · convite enviado ao dono`,
      "sucesso",
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7 motion-safe:animate-rise">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">
            Contas de clientes
          </h1>
          <p className="mt-1 text-[13px] text-txt-muted">
            Crie, configure e acesse o portal de cada cliente
          </p>
        </div>

        <Botao onClick={() => setModalAberto(true)}>
          <UserPlus strokeWidth={1.5} aria-hidden="true" />
          Nova conta
        </Botao>
      </header>

      {contas.length === 0 ? (
        <div className="rounded-card border border-borda bg-surface px-6 py-14 text-center">
          <p className="text-[14px] font-semibold text-txt-primary">Nenhuma conta ainda</p>
          <p className="mt-1 text-[12.5px] text-txt-muted">
            Crie a primeira conta de cliente para começar.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {contas.map((conta) => {
            const suspensa = Boolean(suspensas[conta.id]);
            return (
              <li
                key={conta.id}
                className="flex flex-wrap items-center gap-3.5 rounded-card border border-borda bg-surface px-4.5 py-3.5"
              >
                <span
                  aria-hidden="true"
                  className="flex size-[38px] shrink-0 items-center justify-center rounded-pill text-[12px] font-bold"
                  style={{
                    background: `color-mix(in srgb, ${conta.cor} 15%, transparent)`,
                    color: conta.cor,
                  }}
                >
                  {conta.iniciais}
                </span>

                <div className="min-w-[150px] flex-1">
                  <p className="text-[13.5px] font-semibold text-txt-primary">{conta.nome}</p>
                  <p className="text-[11px] text-txt-muted">
                    {rotuloSegmento(conta.segmento)} · {conta.usuarios} usuários · desde{" "}
                    {conta.desde}
                  </p>
                </div>

                <button
                  type="button"
                  title="Clique para trocar o plano desta conta"
                  onClick={() => trocarPlano(conta)}
                  className={cn(
                    "cursor-pointer rounded-pill border border-dashed px-2.5 py-0.5 text-[10.5px] font-semibold whitespace-nowrap transition-colors duration-150",
                    "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
                    planoEmDestaque(conta.plano)
                      ? "border-primario/50 bg-primario/12 text-primario hover:bg-primario/20"
                      : "border-borda-4 bg-elevated text-txt-muted hover:text-txt-primary",
                  )}
                >
                  {conta.plano}
                </button>

                <span className="w-[92px] text-right text-[12.5px] font-semibold text-txt-primary tabular-nums">
                  {moeda(conta.mrr)}/mês
                </span>

                <Badge tom={suspensa ? "erro" : "sucesso"} comDot>
                  {suspensa ? "Suspensa" : "Ativa"}
                </Badge>

                <div className="flex gap-1.5">
                  <Botao
                    variante="secundario"
                    tamanho="sm"
                    onClick={() => acessar(conta)}
                    className="border-primario text-primario hover:border-primario hover:bg-primario/10"
                  >
                    Acessar conta
                  </Botao>
                  <Botao
                    variante="fantasma"
                    tamanho="sm"
                    onClick={() => alternarSuspensao(conta)}
                  >
                    {suspensa ? "Reativar" : "Suspender"}
                  </Botao>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ModalNovaConta
        aberto={modalAberto}
        planos={planosIniciais}
        onFechar={() => setModalAberto(false)}
        onCriar={criarConta}
      />
    </div>
  );
}
