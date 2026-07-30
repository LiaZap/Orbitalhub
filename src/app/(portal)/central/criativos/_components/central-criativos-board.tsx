"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { CardCriativo } from "@/app/(portal)/criativos/_components/card-criativo";
import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label, Select } from "@/components/ui/input";
import { Kanban, type ColunaKanban } from "@/components/ui/kanban";
import { useToast } from "@/components/ui/toast";
import { enviarCriativoAction, moverCriativoCentralAction } from "@/lib/actions/criativos";
import { CONTAS } from "@/lib/mocks/central";
import {
  COLUNAS_CRIATIVOS,
  TODAS_AS_CAMPANHAS,
  dataCurta,
  type Criativo,
} from "@/lib/mocks/criativos";
import { ModalEnviarCriativo, type NovoCriativo } from "./modal-enviar-criativo";

/** Conta de demonstracao que recebe as pecas (coerencia: central.ts). */
const CLIENTE = CONTAS[0]?.nome ?? "a conta do cliente";

const VAZIO = "Nada em produção com esse filtro. Envie uma peça para começar 🛰️";

export interface CentralCriativosBoardProps {
  criativos: readonly Criativo[];
  campanhas: readonly string[];
}

/**
 * Producao de criativos (lado agencia). O MESMO board do cliente, mas aqui a
 * Equipe Orbital PRODUZ: o "orbital" move os cards livremente (nao ha a trava de
 * aprovacao do Dono — quem aprova e o cliente, na tela dele) e "Enviar criativo"
 * cria o card em "Aguardando aprovacao", fechando o ciclo agencia -> cliente.
 */
export function CentralCriativosBoard({
  criativos: criativosIniciais,
  campanhas,
}: CentralCriativosBoardProps) {
  const { sessao, papel } = useSessao();
  const { toast } = useToast();

  const [criativos, setCriativos] = React.useState<Criativo[]>(() =>
    criativosIniciais.map((c) => ({ ...c })),
  );
  const [campanha, setCampanha] = React.useState(TODAS_AS_CAMPANHAS);
  const [enviando, setEnviando] = React.useState(false);
  const [salvando, setSalvando] = React.useState(false);

  const visiveis = React.useMemo(
    () => criativos.filter((c) => campanha === TODAS_AS_CAMPANHAS || c.campanha === campanha),
    [criativos, campanha],
  );

  // A Central Orbital e EXCLUSIVA do papel "orbital". Enquanto o login real nao
  // existe, getSessao() devolve sempre o Dono, entao a page NAO pode dar redirect
  // no servidor (loop com o Shell). O Shell ja mandou o usuario nao-orbital para
  // /painel; aqui so evitamos renderizar o conteudo por um frame.
  if (papel !== "orbital") return null;

  /**
   * A agência PRODUZ, mas NÃO aprova: arrastar para "Aprovado" é do cliente, e
   * "Publicado" exige a peça já aprovada. Guarda de cliente (o servidor também
   * barra em moverCriativoCentralAction — defesa em profundidade).
   */
  function podeMover(item: Criativo, coluna: ColunaKanban): true | string {
    if (coluna.chave === "aprovado") return "A aprovação é do cliente, na tela dele.";
    if (coluna.chave === "publicado" && item.coluna !== "aprovado") {
      return "A peça precisa ser aprovada antes de publicar.";
    }
    return true;
  }

  async function mover(id: string, destino: string) {
    // A agência gerencia o quadro de produção (a aprovação é do cliente). Otimista + rollback.
    const anterior = criativos;
    setCriativos((atuais) =>
      atuais.map((c) => (c.id === id ? { ...c, coluna: destino as Criativo["coluna"] } : c)),
    );
    const r = await moverCriativoCentralAction(id, destino);
    if (!r.ok) {
      setCriativos(anterior);
      toast(r.aviso ?? "Não foi possível mover o criativo. Tente de novo.", "erro");
    }
  }

  async function enviar(dados: NovoCriativo) {
    setSalvando(true);
    try {
      const r = await enviarCriativoAction({
        titulo: dados.titulo,
        tipo: dados.tipo,
        prazo: dados.prazo || dataCurta(new Date()),
        campanha: dados.campanha,
        legenda: dados.legenda,
      });
      if (!r.ok || !r.criativo) {
        toast(r.aviso ?? "Não deu para enviar agora. Tente de novo em instantes.", "erro");
        return;
      }
      setCriativos((atuais) => [r.criativo!, ...atuais]);
      // Mostra o card recem-enviado mesmo com filtro ativo.
      setCampanha(dados.campanha);
      setEnviando(false);
      toast(
        `Criativo enviado · "${dados.titulo}" caiu em Aguardando aprovação na conta ${CLIENTE} 🛰️`,
        "sucesso",
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1320px] px-8 py-7">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">
            Produção de criativos
          </h1>
          <p className="mt-1 text-[13px] text-txt-muted">
            O mesmo quadro que o cliente vê · envie uma peça e ela cai em “Aguardando aprovação” na
            conta {CLIENTE}.
          </p>
        </div>

        <div className="flex items-end gap-3">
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
              className="w-[220px]"
            >
              {campanhas.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>

          <Botao onClick={() => setEnviando(true)}>
            <Plus strokeWidth={1.5} aria-hidden="true" />
            Enviar criativo para aprovação
          </Botao>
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
          rotuloCard={(item) => item.titulo}
          mensagemCelebracao={(item) => `Publicado 🛰️ · "${item.titulo}" está no ar`}
          renderCard={(item) => <CardCriativo criativo={item} />}
          vazio={VAZIO}
        />
      )}

      <ModalEnviarCriativo
        aberto={enviando}
        onFechar={() => setEnviando(false)}
        campanhas={campanhas}
        salvando={salvando}
        onEnviar={enviar}
      />
    </div>
  );
}
