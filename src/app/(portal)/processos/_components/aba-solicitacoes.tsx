"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { Card, CardTitulo, LabelCaps } from "@/components/ui/card";
import { Campo, Textarea } from "@/components/ui/input";
import {
  TIPOS_SOLICITACAO,
  TOM_STATUS_TICKET,
  type NovaSolicitacao,
  type Ticket,
} from "@/lib/mocks/processos";
import { cn } from "@/lib/utils";
import { ZonaAnexo } from "./zona-anexo";

export interface AbaSolicitacoesProps {
  tickets: readonly Ticket[];
  /** Rascunho vive no pai: trocar de aba desmonta esta aba e nao pode apagar o texto. */
  rascunho: NovaSolicitacao;
  onMudarRascunho: (rascunho: NovaSolicitacao) => void;
  onEnviar: (dados: NovaSolicitacao) => Promise<void>;
}

/**
 * Aba SOLICITACOES — o formulario vira um ticket numerado com status
 * ("Em análise" ate o time Orbital triar, na tela Demandas da Central).
 * Formulario CONTROLADO pelo pai (quem limpa o rascunho no sucesso e o pai).
 */
export function AbaSolicitacoes({
  tickets,
  rascunho,
  onMudarRascunho,
  onEnviar,
}: AbaSolicitacoesProps) {
  const [erro, setErro] = React.useState<string | undefined>(undefined);
  const [enviando, setEnviando] = React.useState(false);

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();

    if (rascunho.descricao.trim().length < 5) {
      setErro("Conte em uma frase o que você precisa — assim a Orbital já começa certo.");
      return;
    }

    setErro(undefined);
    setEnviando(true);
    try {
      await onEnviar(rascunho);
    } catch {
      setErro("Não conseguimos enviar agora. Nada foi perdido — tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[1fr_1.2fr]">
      <Card className="p-5 motion-safe:animate-rise">
        <CardTitulo className="mb-3.5 text-[16px]">Nova solicitação</CardTitulo>

        <form onSubmit={enviar} noValidate>
          <LabelCaps className="mb-1.5 block" id="rotulo-tipo">
            Tipo
          </LabelCaps>
          <div
            role="radiogroup"
            aria-labelledby="rotulo-tipo"
            className="mb-3.5 flex flex-wrap gap-1.5"
          >
            {TIPOS_SOLICITACAO.map((item) => {
              const ativo = item === rascunho.tipo;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  onClick={() => onMudarRascunho({ ...rascunho, tipo: item })}
                  className={cn(
                    "cursor-pointer rounded-pill border px-3.5 py-1.5 text-[11.5px] font-medium whitespace-nowrap",
                    "transition-colors duration-150 ease-out",
                    "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
                    ativo
                      ? "border-primario/50 bg-primario/18 text-violet-soft"
                      : "border-borda bg-surface text-txt-muted hover:text-txt-primary",
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <Campo label="Descrição" erro={erro} className="mb-3">
            <Textarea
              value={rascunho.descricao}
              onChange={(e) => onMudarRascunho({ ...rascunho, descricao: e.target.value })}
              placeholder="Conte o que você precisa…"
              className="min-h-20 bg-deep"
            />
          </Campo>

          <ZonaAnexo
            anexo={rascunho.anexo}
            onAnexar={(nome) => onMudarRascunho({ ...rascunho, anexo: nome })}
          />

          <Botao type="submit" tamanho="lg" className="mt-3.5 w-full" disabled={enviando}>
            {enviando ? "Enviando…" : "Enviar solicitação"}
          </Botao>
        </form>
      </Card>

      <section className="flex flex-col gap-2">
        <LabelCaps className="mt-1 mb-0.5">Suas solicitações</LabelCaps>

        {tickets.length === 0 ? (
          <p className="rounded-card border border-borda bg-surface px-4 py-6 text-center text-[13px] text-txt-muted">
            Nenhuma solicitação aberta. Quando pedir algo à Orbital, o chamado
            aparece aqui com o status.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {tickets.map((ticket, i) => (
              <li
                key={ticket.numero}
                className="flex items-center gap-3 rounded-card border border-borda bg-surface px-4 py-3.5 motion-safe:animate-rise"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <span className="tabular text-[12px] text-txt-muted">#{ticket.numero}</span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-txt-primary">
                    {ticket.titulo}
                  </p>
                  <p className="mt-px text-[11px] text-txt-muted">{ticket.data}</p>
                </div>

                <Badge tom={TOM_STATUS_TICKET[ticket.status]}>{ticket.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
