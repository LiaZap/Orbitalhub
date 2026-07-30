"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";
import { CardKpi } from "@/components/ui/card-kpi";
import { Kanban, type ColunaKanban, type ItemKanban } from "@/components/ui/kanban";
import { useToast } from "@/components/ui/toast";
import { criarOportunidade, moverOportunidade } from "@/lib/actions/funil";
import { temPermissao } from "@/lib/auth/permissoes";
import {
  detalheDaOportunidade,
  ETAPA_FINAL,
  kpisDoFunil,
  type EtapaIndice,
  type Oportunidade,
} from "@/lib/mocks/funil";
import { CardOportunidade } from "./card-oportunidade";
import { ModalNovaOportunidade, type NovaOportunidade } from "./modal-nova-oportunidade";

/** O Kanban e generico: o card carrega a oportunidade inteira junto. */
type CardFunil = ItemKanban & { oportunidade: Oportunidade };

export interface FunilClienteProps {
  oportunidades: readonly Oportunidade[];
}

/**
 * Funil (CRM). Tudo que tem nome vem do preset de nicho do tenant:
 * o titulo (`nicho.funil`) e as 4 colunas (`nicho.etapas`). Trocar o segmento
 * da conta reescreve a tela inteira sem tocar em uma linha daqui.
 *
 * O papel vem de useSessao() porque a topbar ("VER COMO") troca a persona em
 * tempo de execucao — a barreira REAL de RBAC ja aconteceu no page.tsx (server).
 */
export function FunilCliente({ oportunidades }: FunilClienteProps) {
  const { sessao, nicho } = useSessao();
  const { toast } = useToast();

  const [itens, setItens] = React.useState<readonly Oportunidade[]>(oportunidades);
  const [modalAberto, setModalAberto] = React.useState(false);

  const podeVer = temPermissao(sessao, "funil:ver");
  const podeCriar = temPermissao(sessao, "funil:criar");

  const colunas = React.useMemo<readonly ColunaKanban[]>(
    () => nicho.etapas.map((titulo, i) => ({ chave: String(i), titulo })),
    [nicho.etapas],
  );

  const cards = React.useMemo<readonly CardFunil[]>(
    () =>
      itens.map((o) => ({
        id: o.id,
        coluna: String(o.etapa),
        oportunidade: o,
      })),
    [itens],
  );

  /** Mover reseta o contador de dias: o card acabou de entrar na etapa. */
  async function mover(id: string, colunaDestino: string) {
    const etapa = Number(colunaDestino) as EtapaIndice;
    const anterior = itens.find((o) => o.id === id);
    // Otimista: o card muda de coluna na hora; a action persiste.
    setItens((atuais) =>
      atuais.map((o) => (o.id === id ? { ...o, etapa, diasNaEtapa: 0 } : o)),
    );
    const r = await moverOportunidade(id, etapa);
    if (!r.ok && anterior) {
      setItens((atuais) => atuais.map((o) => (o.id === id ? anterior : o)));
      toast(r.aviso ?? "Não foi possível mover. Tente de novo.", "erro");
    }
  }

  async function criar(dados: NovaOportunidade) {
    const tempId = `op-${Date.now()}`;
    const nova: Oportunidade = {
      id: tempId,
      contaId: sessao.contaId,
      nome: dados.nome,
      etapa: dados.etapa,
      valor: dados.valor,
      origem: dados.origem,
      responsavel: sessao.usuario.iniciais,
      diasNaEtapa: 0,
      detalhe: dados.detalhe,
      indiceDetalhe: 0,
    };
    // Otimista: entra no board na hora; a action persiste e devolve o id real.
    setItens((atuais) => [...atuais, nova]);
    toast(`Oportunidade de ${nova.nome} criada no funil`, "sucesso");

    const r = await criarOportunidade(dados);
    if (!r.ok || !r.id) {
      setItens((atuais) => atuais.filter((o) => o.id !== tempId));
      toast(r.aviso ?? "Não foi possível criar a oportunidade. Tente de novo.", "erro");
      return;
    }
    // Troca o id temporário pelo real — sem isto, arrastar o card antes do reload
    // tentaria mover um id que não existe no banco.
    setItens((atuais) => atuais.map((o) => (o.id === tempId ? { ...o, id: r.id! } : o)));
  }

  // O Vendedor nao tem este modulo (docs/rbac.md). O server ja barra o acesso
  // direto; isto cobre a troca de persona pelo "VER COMO" da topbar.
  if (!podeVer) {
    return (
      <div className="mx-auto flex w-full max-w-[520px] flex-col items-center gap-5 px-8 py-20 text-center">
        <AnelOrbital tamanho={64}>
          <span className="text-[22px]" aria-hidden="true">
            🔒
          </span>
        </AnelOrbital>
        <div className="space-y-1.5">
          <h1 className="font-display text-[22px] font-bold text-txt-primary">
            Este módulo não faz parte do seu acesso
          </h1>
          <p className="text-[13px] text-txt-muted">
            O funil é visível para o dono e para a gestão da conta.
          </p>
        </div>
      </div>
    );
  }

  const kpis = kpisDoFunil(itens);

  return (
    <div className="mx-auto w-full max-w-[1320px] px-8 py-7">
      <header className="mb-4.5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">{nicho.funil}</h1>
          <p className="mt-1 text-[13px] text-txt-muted">
            Arraste as oportunidades entre as etapas · cada negócio tem o funil com a linguagem
            certa
          </p>
        </div>

        {podeCriar && (
          <Botao onClick={() => setModalAberto(true)}>
            <Plus strokeWidth={1.5} aria-hidden="true" />
            Nova oportunidade
          </Botao>
        )}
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
              Órbita vazia por enquanto
            </p>
            <p className="max-w-sm text-[13px] text-txt-muted">
              Nenhuma oportunidade no {nicho.funil.toLowerCase()}. Cadastre a primeira e
              acompanhe ela até {nicho.etapas[3].toLowerCase()}.
            </p>
          </div>
          {podeCriar && (
            <Botao onClick={() => setModalAberto(true)}>
              <Plus strokeWidth={1.5} aria-hidden="true" />
              Nova oportunidade
            </Botao>
          )}
        </div>
      ) : (
        <Kanban<CardFunil>
          colunas={colunas}
          itens={cards}
          onMover={mover}
          colunaCelebracao={String(ETAPA_FINAL)}
          mensagemCelebracao={(card, coluna) =>
            `${card.oportunidade.nome} chegou em ${coluna.titulo} · parabéns! 🎉`
          }
          rotuloCard={(card) => card.oportunidade.nome}
          vazio="Arraste uma oportunidade para cá"
          renderCard={(card) => (
            <CardOportunidade
              oportunidade={card.oportunidade}
              detalhe={detalheDaOportunidade(card.oportunidade, sessao.conta.nicho)}
            />
          )}
          className="motion-safe:animate-rise"
        />
      )}

      <ModalNovaOportunidade
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        onCriar={criar}
      />
    </div>
  );
}
