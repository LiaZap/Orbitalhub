"use client";

import * as React from "react";

import { useSessao } from "@/components/providers/sessao-provider";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { assumirDemandaAction } from "@/lib/actions/central";
import {
  type Demanda,
  type StatusDemanda,
  type TipoDemanda,
} from "@/lib/mocks/central";
import { ModalResponderCriativo } from "./modal-responder-criativo";

/** Cor do badge por tipo de ticket (prototipo linhas 836-865). */
const TOM_TIPO: Record<TipoDemanda, BadgeProps["tom"]> = {
  Criativo: "primario", // azul
  Site: "informativo", // ciano
  Urgente: "erro", // vermelho
  Suporte: "atencao", // ambar
};

/** Cor do badge por status. */
const TOM_STATUS: Record<StatusDemanda, BadgeProps["tom"]> = {
  Aberta: "atencao",
  "Em atendimento": "informativo",
  Resolvida: "sucesso",
};

/**
 * Demandas dos clientes — fila de tickets de todas as contas para o time
 * Orbital. "Assumir" leva de Aberta -> Em atendimento; ticket de criativo
 * ganha "Responder com criativo" (modal pre-preenchido).
 */
export function DemandasCliente({ demandasIniciais }: { demandasIniciais: readonly Demanda[] }) {
  const { papel, sessao } = useSessao();
  const { toast } = useToast();

  const [itens, setItens] = React.useState<readonly Demanda[]>(demandasIniciais);
  const [alvoCriativo, setAlvoCriativo] = React.useState<Demanda | null>(null);

  // RBAC: a Central e exclusiva da Equipe Orbital. Com a auth mockada (sempre
  // Dono) o Shell ja redireciona para /painel; aqui so evitamos renderizar.
  // Quando o login real existir, a guarda sobe para o servidor (page.tsx).
  if (papel !== "orbital") return null;

  const eu = sessao.usuario.nome.split(" ")[0] ?? sessao.usuario.nome;

  /** Aberta → Em atendimento + responsável (persistido). Reverte se a action falha. */
  async function marcarEmAtendimento(demanda: Demanda) {
    const anterior = itens;
    setItens((atuais) =>
      atuais.map((d) =>
        d.id === demanda.id ? { ...d, status: "Em atendimento", responsavel: eu } : d,
      ),
    );
    const r = await assumirDemandaAction(demanda.id, eu);
    if (!r.ok) {
      setItens(anterior);
      toast(r.aviso ?? "Não foi possível atualizar a demanda. Tente de novo.", "erro");
      return false;
    }
    return true;
  }

  async function assumir(id: string) {
    const alvo = itens.find((d) => d.id === id);
    if (!alvo) return;
    if (await marcarEmAtendimento(alvo)) {
      toast(`Você assumiu a demanda de ${alvo.conta}`, "sucesso");
    }
  }

  async function enviarCriativo(demanda: Demanda) {
    setAlvoCriativo(null);
    if (await marcarEmAtendimento(demanda)) {
      toast(`Criativo enviado para ${demanda.conta}`, "sucesso");
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1080px] px-8 py-7">
      <header className="mb-5.5">
        <h1 className="font-display text-[32px] font-bold text-txt-primary">
          Demandas dos clientes
        </h1>
        <p className="mt-1 text-[13px] text-txt-muted">
          Solicitações abertas em todas as contas · atribua ao time Orbital
        </p>
      </header>

      {itens.length === 0 ? (
        <div className="flex flex-col items-center gap-2.5 rounded-card border border-borda bg-surface px-8 py-16 text-center motion-safe:animate-rise">
          <p className="font-display text-[18px] font-bold text-txt-primary">
            Nenhuma demanda aberta
          </p>
          <p className="text-[13px] text-txt-muted">
            Quando um cliente abrir uma solicitação, ela aparece aqui.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2 motion-safe:animate-rise">
          {itens.map((d) => (
            <li
              key={d.id}
              className="flex flex-wrap items-center gap-3 rounded-card border border-borda bg-surface px-4 py-[13px]"
            >
              <span
                aria-hidden="true"
                className="flex size-[34px] shrink-0 items-center justify-center rounded-pill text-[12px] font-semibold"
                style={{
                  background: `color-mix(in srgb, ${d.cor} 15%, transparent)`,
                  color: d.cor,
                }}
              >
                {d.iniciais}
              </span>

              <div className="min-w-[180px] flex-1">
                <p className="text-[13.5px] font-semibold text-txt-primary">{d.titulo}</p>
                <p className="mt-px text-[11.5px] text-txt-muted">
                  {d.conta} · {d.quando}
                </p>
              </div>

              <Badge tom={TOM_TIPO[d.tipo]}>{d.tipo}</Badge>
              <Badge tom={TOM_STATUS[d.status]} comDot>
                {d.status}
              </Badge>

              {d.status === "Aberta" && (
                <Botao
                  variante="secundario"
                  tamanho="sm"
                  onClick={() => assumir(d.id)}
                  className="border-primario/50 text-primario hover:border-primario hover:bg-primario/10"
                >
                  Assumir
                </Botao>
              )}

              {d.tipo === "Criativo" && d.status !== "Resolvida" && (
                <Botao
                  variante="secundario"
                  tamanho="sm"
                  onClick={() => setAlvoCriativo(d)}
                  className="border-sucesso/50 text-sucesso hover:border-sucesso hover:bg-sucesso/10"
                >
                  Responder com criativo
                </Botao>
              )}

              {d.responsavel && (
                <span className="text-[11.5px] text-txt-muted">
                  com{" "}
                  <b className="font-semibold text-txt-primary">{d.responsavel}</b>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <ModalResponderCriativo
        demanda={alvoCriativo}
        onFechar={() => setAlvoCriativo(null)}
        onEnviar={enviarCriativo}
      />
    </div>
  );
}
