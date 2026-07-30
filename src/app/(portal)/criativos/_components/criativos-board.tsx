"use client";

import * as React from "react";

import { ModalConfirmacaoBlock } from "@/components/modal-confirmacao-block";
import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Card } from "@/components/ui/card";
import { Label, Select } from "@/components/ui/input";
import { Kanban, type ColunaKanban } from "@/components/ui/kanban";
import { useToast } from "@/components/ui/toast";
import { aprovarCriativoAction, moverCriativoAction } from "@/lib/actions/criativos";
import { temPermissao } from "@/lib/auth/permissoes";
import {
  COLUNA_CELEBRACAO,
  COLUNAS_CRIATIVOS,
  TODAS_AS_CAMPANHAS,
  dataCurta,
  horaCurta,
  type ColunaCriativo,
  type ComentarioCriativo,
  type Criativo,
  type PinCriativo,
} from "@/lib/mocks/criativos";
import { CardCriativo } from "./card-criativo";
import { ModalRevisao } from "./modal-revisao";

const VAZIO = "Nenhum criativo por aqui. Sua próxima campanha está em produção 🛰️";

/** Colunas em que a peca ainda pode ser aprovada (prototipo: canApprove). */
const APROVAVEIS: readonly ColunaCriativo[] = ["producao", "aguardando"];

export interface CriativosBoardProps {
  criativos: readonly Criativo[];
  pins: Record<string, readonly PinCriativo[]>;
  comentarios: Record<string, readonly ComentarioCriativo[]>;
  campanhas: readonly string[];
}

export function CriativosBoard({
  criativos: criativosIniciais,
  pins: pinsIniciais,
  comentarios: comentariosIniciais,
  campanhas,
}: CriativosBoardProps) {
  const { sessao } = useSessao();
  const { toast } = useToast();

  const [criativos, setCriativos] = React.useState<Criativo[]>(() =>
    criativosIniciais.map((c) => ({ ...c })),
  );
  const [pins, setPins] = React.useState<Record<string, PinCriativo[]>>(() => copiar(pinsIniciais));
  const [comentarios, setComentarios] = React.useState<Record<string, ComentarioCriativo[]>>(() =>
    copiar(comentariosIniciais),
  );

  const [campanha, setCampanha] = React.useState(TODAS_AS_CAMPANHAS);
  const [abertoId, setAbertoId] = React.useState<string | null>(null);
  const [confirmando, setConfirmando] = React.useState(false);
  const [salvando, setSalvando] = React.useState(false);

  // O papel vem do contexto: trocar a persona na topbar tira o botao Aprovar
  // na hora, sem recarregar a pagina (docs/rbac.md — so o Dono aprova).
  const podeVer = temPermissao(sessao, "criativos:ver");
  const podeAprovar = temPermissao(sessao, "criativos:aprovar");

  const visiveis = React.useMemo(
    () => criativos.filter((c) => campanha === TODAS_AS_CAMPANHAS || c.campanha === campanha),
    [criativos, campanha],
  );

  const aberto = criativos.find((c) => c.id === abertoId) ?? null;

  if (!podeVer) {
    return (
      <div className="mx-auto flex w-full max-w-[1320px] flex-col items-center gap-4 px-8 py-16 text-center">
        <AnelOrbital tamanho={56}>
          <span className="text-[20px]">🔒</span>
        </AnelOrbital>
        <h1 className="font-display text-[22px] font-bold text-txt-primary">
          Criativos é do Dono e do Gestor
        </h1>
        <p className="max-w-sm text-[13px] text-txt-muted">
          Seu acesso é o atendimento e a sua agenda. Fale com o Dono se precisar ver as peças da
          campanha.
        </p>
      </div>
    );
  }

  function anexarComentario(id: string, comentario: ComentarioCriativo) {
    setComentarios((atuais) => ({ ...atuais, [id]: [...(atuais[id] ?? []), comentario] }));
  }

  /** Trilha de auditoria da aprovacao — vale para os DOIS caminhos (botao e arrastar). */
  function comentarioDeAprovacao(id: string): ComentarioCriativo {
    const agora = new Date();
    return {
      id: `log-${id}-${agora.getTime()}`,
      autor: "Registro do sistema",
      iniciais: "✓",
      quando: dataCurta(agora),
      tom: "sistema",
      texto: `Aprovado por ${sessao.usuario.nome} em ${dataCurta(agora)} às ${horaCurta(agora)}.`,
    };
  }

  /**
   * RBAC do arrastar (docs/rbac.md — so o Dono aprova).
   * Vale para o mouse e para as setas do teclado: o <Kanban> chama esta guarda
   * ANTES de mover e, se bloquear, o card fica onde esta e sai um toast de erro.
   *
   * Nao basta esconder o botao "Aprovar": sem isto o Gestor aprovava arrastando,
   * ou mandava direto para "Publicado" uma peca que ninguem aprovou.
   */
  function podeMover(item: Criativo, coluna: ColunaKanban): true | string {
    if (podeAprovar) return true;
    if (coluna.chave === COLUNA_CELEBRACAO) {
      return "Só o Dono aprova criativos. Você pode comentar e solicitar ajustes.";
    }
    if (coluna.chave === "publicado" && item.coluna !== "aprovado") {
      return "Esta peça precisa da aprovação do Dono antes de ir para Publicado.";
    }
    return true;
  }

  async function mover(id: string, destino: string) {
    // Arrastar para "Aprovado" TAMBEM e aprovar: o servidor revalida a regra
    // (defesa em profundidade, alem da guarda do Kanban). Otimista + rollback.
    const anterior = criativos;
    setCriativos((atuais) =>
      atuais.map((c) => (c.id === id ? { ...c, coluna: destino as Criativo["coluna"] } : c)),
    );
    const r = await moverCriativoAction(id, destino);
    if (!r.ok) {
      setCriativos(anterior);
      toast(r.aviso ?? "Não foi possível mover o criativo. Tente de novo.", "erro");
      return;
    }
    // Aprovacao gera o registro de auditoria (comentario local, camada mock).
    if (destino === COLUNA_CELEBRACAO) anexarComentario(id, comentarioDeAprovacao(id));
  }

  function fixarPin(x: number, y: number, texto: string) {
    if (!aberto) return;
    const id = aberto.id;
    const n = (pins[id]?.length ?? 0) + 1;
    const agora = new Date();

    setPins((atuais) => ({ ...atuais, [id]: [...(atuais[id] ?? []), { n, x, y, texto }] }));
    anexarComentario(id, {
      id: `pin-${id}-${n}`,
      autor: "Você",
      iniciais: sessao.usuario.iniciais,
      quando: `${dataCurta(agora)} ${horaCurta(agora)}`,
      tom: "voce",
      pin: n,
      texto,
    });
    toast(`Comentário ${n} fixado na imagem`, "primario");
  }

  async function confirmarAprovacao() {
    if (!aberto || !podeAprovar) return;
    const criativo = aberto;
    setSalvando(true);

    try {
      const r = await aprovarCriativoAction(criativo.id);
      if (!r.ok) {
        toast(r.aviso ?? "Não deu para aprovar agora. Tente de novo em instantes.", "erro");
        return;
      }
      setCriativos((atuais) =>
        atuais.map((c) => (c.id === criativo.id ? { ...c, coluna: "aprovado" } : c)),
      );
      anexarComentario(criativo.id, comentarioDeAprovacao(criativo.id));

      setConfirmando(false);
      setAbertoId(null);
      toast(`Criativo aprovado · "${criativo.titulo}" foi para Aprovado 🛰️`, "sucesso");
    } finally {
      setSalvando(false);
    }
  }

  async function solicitarAjustes(texto: string) {
    if (!aberto) return;
    const criativo = aberto;
    const anterior = criativos;
    const agora = new Date();

    // Pedir ajustes devolve a peça para "Em produção" — persiste (board compartilhado
    // com a Central); senão a agência nunca veria a volta pelo estado do quadro.
    setCriativos((atuais) =>
      atuais.map((c) => (c.id === criativo.id ? { ...c, coluna: "producao" } : c)),
    );
    anexarComentario(criativo.id, {
      id: `aj-${criativo.id}-${agora.getTime()}`,
      autor: "Você",
      iniciais: sessao.usuario.iniciais,
      quando: `${dataCurta(agora)} ${horaCurta(agora)}`,
      tom: "voce",
      texto: `Ajustes solicitados: ${texto}`,
    });
    setAbertoId(null);

    const r = await moverCriativoAction(criativo.id, "producao");
    if (!r.ok) {
      setCriativos(anterior);
      toast(r.aviso ?? "Não foi possível registrar o pedido de ajustes. Tente de novo.", "erro");
      return;
    }
    toast("Ajustes solicitados · o time Orbital foi avisado", "atencao");
  }

  return (
    <div className="mx-auto w-full max-w-[1320px] px-8 py-7">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">Criativos</h1>
          <p className="mt-1 text-[13px] text-txt-muted">
            Acompanhe e aprove as peças da sua próxima campanha. Arraste os cards entre as colunas.
          </p>
        </div>

        <div>
          <Label htmlFor="filtro-campanha">Filtrar por campanha</Label>
          <Select
            id="filtro-campanha"
            value={campanha}
            onChange={(e) => {
              setCampanha(e.target.value);
              toast(
                e.target.value === TODAS_AS_CAMPANHAS
                  ? "Mostrando todas as campanhas"
                  : `Mostrando a campanha ${e.target.value}`,
                "primario",
              );
            }}
            className="w-[230px]"
          >
            {campanhas.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
      </header>

      {visiveis.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <AnelOrbital tamanho={44} />
          <p className="max-w-xs text-[13px] leading-relaxed text-txt-muted">{VAZIO}</p>
        </Card>
      ) : (
        <Kanban
          colunas={COLUNAS_CRIATIVOS}
          itens={visiveis}
          onMover={mover}
          podeMover={podeMover}
          aoAbrir={(item) => setAbertoId(item.id)}
          colunaCelebracao={COLUNA_CELEBRACAO}
          mensagemCelebracao={(item) => `Criativo aprovado · "${item.titulo}" foi para Aprovado 🛰️`}
          rotuloCard={(item) => item.titulo}
          renderCard={(item) => <CardCriativo criativo={item} />}
          vazio={VAZIO}
        />
      )}

      {aberto && (
        <ModalRevisao
          criativo={aberto}
          pins={pins[aberto.id] ?? []}
          comentarios={comentarios[aberto.id] ?? []}
          // So faz sentido aprovar o que ainda nao foi aprovado/publicado.
          podeAprovar={podeAprovar && APROVAVEIS.includes(aberto.coluna)}
          contaNome={sessao.conta.nome}
          contaMonograma={sessao.conta.monograma}
          onFechar={() => setAbertoId(null)}
          onFixarPin={fixarPin}
          onAprovar={() => setConfirmando(true)}
          onSolicitarAjustes={solicitarAjustes}
        />
      )}

      <ModalConfirmacaoBlock
        aberto={confirmando}
        titulo="Aprovar este criativo?"
        mensagem={`"${aberto?.titulo ?? ""}" será liberado para publicação. A aprovação fica registrada no histórico com seu nome, data e hora.`}
        rotuloConfirmar="Confirmar aprovação"
        carregando={salvando}
        onConfirmar={confirmarAprovacao}
        onCancelar={() => setConfirmando(false)}
      />
    </div>
  );
}

/** Copia rasa dos mocks: o board edita o estado sem tocar na fonte importada. */
function copiar<T>(origem: Record<string, readonly T[]>): Record<string, T[]> {
  return Object.fromEntries(Object.entries(origem).map(([id, itens]) => [id, [...itens]]));
}
