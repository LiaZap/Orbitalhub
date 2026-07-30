"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";
import { CardKpi } from "@/components/ui/card-kpi";
import { Kanban, type ColunaKanban, type ItemKanban } from "@/components/ui/kanban";
import { useToast } from "@/components/ui/toast";
import { criarProspectAction, moverProspectAction } from "@/lib/actions/central";
import {
  ETAPAS_FUNIL_AGENCIA,
  TAXA_FECHAMENTO_90D,
  type Prospect,
} from "@/lib/mocks/central";
import { formatarReais } from "@/lib/mocks/funil";
import { CardProspect } from "./card-prospect";
import { ModalNovoProspect, type NovoProspect } from "./modal-novo-prospect";

/** O Kanban e generico: o card carrega o prospect inteiro junto. */
type CardFunil = ItemKanban & { prospect: Prospect };

const ETAPA_FECHADO = ETAPAS_FUNIL_AGENCIA.length - 1;

/**
 * Funil DA AGENCIA — prospeccao de novos clientes do Orbital Hub (venda de PLANO,
 * nao confundir com o funil do cliente). Cada card e um MRR/mes potencial.
 *
 * RBAC (docs/rbac.md): a Central Orbital e EXCLUSIVA do papel "orbital". Como a
 * auth mockada devolve sempre o Dono, o guard fica no CLIENTE (o Shell ja mandou
 * o Dono para /painel). Quando o login real existir, getSessao devolve o papel e
 * a page pode guardar no servidor.
 */
export function CentralFunil({ prospectsIniciais }: { prospectsIniciais: readonly Prospect[] }) {
  const { papel } = useSessao();
  const { toast } = useToast();
  const [itens, setItens] = React.useState<readonly Prospect[]>(prospectsIniciais);
  const [modalAberto, setModalAberto] = React.useState(false);

  const colunas = React.useMemo<readonly ColunaKanban[]>(
    () => ETAPAS_FUNIL_AGENCIA.map((titulo, i) => ({ chave: String(i), titulo })),
    [],
  );

  const cards = React.useMemo<readonly CardFunil[]>(
    () => itens.map((p) => ({ id: p.id, coluna: String(p.etapa), prospect: p })),
    [itens],
  );

  // KPIs do prototipo (agKpis): abertos e MRR potencial sao vivos (recomputam ao
  // arrastar); ticket medio e a media de TODOS os prospects; a taxa de fechamento
  // (90d) e o indicador historico congelado da central.ts.
  const kpis = React.useMemo(() => {
    const abertos = itens.filter((p) => p.etapa < ETAPA_FECHADO);
    const soma = (lista: readonly Prospect[]) => lista.reduce((s, p) => s + p.mrrPotencial, 0);
    const ticketMedio = itens.length ? Math.round(soma(itens) / itens.length) : 0;
    return [
      { label: "PROSPECTS ABERTOS", valor: String(abertos.length) },
      { label: "MRR POTENCIAL NO FUNIL", valor: formatarReais(soma(abertos)) },
      { label: "TAXA DE FECHAMENTO (90D)", valor: TAXA_FECHAMENTO_90D },
      { label: "TICKET MÉDIO", valor: formatarReais(ticketMedio) },
    ];
  }, [itens]);

  async function mover(id: string, colunaDestino: string) {
    const etapa = Number(colunaDestino);
    const anterior = itens;
    setItens((atuais) => atuais.map((p) => (p.id === id ? { ...p, etapa, quando: "agora" } : p)));
    const r = await moverProspectAction(id, etapa);
    if (!r.ok) {
      setItens(anterior);
      toast(r.aviso ?? "Não foi possível mover o prospect. Tente de novo.", "erro");
    }
  }

  async function criar(dados: NovoProspect) {
    const r = await criarProspectAction(dados);
    if (!r.ok || !r.prospect) {
      toast(r.aviso ?? "Não foi possível cadastrar o prospect. Tente de novo.", "erro");
      return;
    }
    setItens((atuais) => [...atuais, r.prospect!]);
    toast(`${r.prospect.nome} entrou no funil da agência`, "sucesso");
  }

  // Guard de RBAC no cliente (ver comentario acima).
  if (papel !== "orbital") return null;

  return (
    <div className="mx-auto w-full max-w-[1320px] px-8 py-7">
      <header className="mb-4.5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">Funil da agência</h1>
          <p className="mt-1 text-[13px] text-txt-muted">
            Prospecção de novos clientes do Orbital Hub · cada card é um MRR potencial
          </p>
        </div>

        <Botao onClick={() => setModalAberto(true)}>
          <Plus strokeWidth={1.5} aria-hidden="true" />
          Novo prospect
        </Botao>
      </header>

      <div className="mb-4.5 grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(190px,1fr))]">
        {kpis.map((kpi, i) => (
          <CardKpi key={kpi.label} label={kpi.label} valor={kpi.valor} indice={i} />
        ))}
      </div>

      {itens.length === 0 ? (
        <div className="flex flex-col items-center gap-5 rounded-card border border-borda bg-surface px-8 py-16 text-center motion-safe:animate-rise">
          <AnelOrbital tamanho={64}>
            <span className="text-[22px]" aria-hidden="true">
              🛰️
            </span>
          </AnelOrbital>
          <div className="space-y-1.5">
            <p className="font-display text-[20px] font-bold text-txt-primary">
              Nenhum prospect no funil
            </p>
            <p className="max-w-sm text-[13px] text-txt-muted">
              Cadastre o primeiro e acompanhe ele da prospecção até o fechamento do plano.
            </p>
          </div>
          <Botao onClick={() => setModalAberto(true)}>
            <Plus strokeWidth={1.5} aria-hidden="true" />
            Novo prospect
          </Botao>
        </div>
      ) : (
        <Kanban<CardFunil>
          colunas={colunas}
          itens={cards}
          onMover={mover}
          mensagemCelebracao={(card, coluna) =>
            `${card.prospect.nome} chegou em ${coluna.titulo} · novo cliente do Hub! 🎉`
          }
          rotuloCard={(card) => card.prospect.nome}
          vazio="Arraste um prospect para cá"
          renderCard={(card) => <CardProspect prospect={card.prospect} />}
          className="motion-safe:animate-rise"
        />
      )}

      <ModalNovoProspect
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onCriar={criar}
      />
    </div>
  );
}
