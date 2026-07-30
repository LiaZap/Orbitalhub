"use client";

import * as React from "react";

import { useSessao } from "@/components/providers/sessao-provider";
import { useToast } from "@/components/ui/toast";
import { alternarTarefaAction, criarTicketAction } from "@/lib/actions/processos";
import { temPermissao } from "@/lib/auth/permissoes";
import {
  ABAS,
  alternarTarefa,
  TIPO_PADRAO,
  type AbaProcessos,
  type Arquivo,
  type NovaSolicitacao,
  type Projeto,
  type Tarefa,
  type Ticket,
} from "@/lib/mocks/processos";
import { cn } from "@/lib/utils";
import { AbaArquivos } from "./aba-arquivos";
import { AbaProjetos } from "./aba-projetos";
import { AbaSolicitacoes } from "./aba-solicitacoes";
import { AbaTarefas } from "./aba-tarefas";

export interface ProcessosClienteProps {
  projetos: readonly Projeto[];
  tarefasIniciais: readonly Tarefa[];
  arquivos: readonly Arquivo[];
  ticketsIniciais: readonly Ticket[];
}

/** Rascunho da solicitacao com o tipo que ja vem marcado. */
const RASCUNHO_VAZIO: NovaSolicitacao = { tipo: TIPO_PADRAO, descricao: "" };

/**
 * Central de Processos — o painel compartilhado agencia x cliente.
 *
 * O estado das 4 abas mora aqui (nao dentro de cada aba) para que concluir uma
 * tarefa, abrir um chamado OU deixar uma solicitacao pela metade sobreviva a
 * troca de aba: so a aba ativa fica montada, entao o rascunho do formulario
 * tambem precisa morar aqui (senao o texto digitado some ao ir ver um arquivo).
 *
 * RBAC: Dono e Gestor. O guard abaixo e a rede de seguranca da UI para a troca
 * de persona do "VER COMO" da topbar, que muda o papel em RUNTIME (a page do
 * servidor ja barrou o acesso direto pela URL).
 */
export function ProcessosCliente({
  projetos,
  tarefasIniciais,
  arquivos,
  ticketsIniciais,
}: ProcessosClienteProps) {
  const { sessao } = useSessao();
  const { toast } = useToast();

  const [aba, setAba] = React.useState<AbaProcessos>("projetos");
  const [tarefas, setTarefas] = React.useState<readonly Tarefa[]>(tarefasIniciais);
  const [tickets, setTickets] = React.useState<readonly Ticket[]>(ticketsIniciais);
  const [rascunho, setRascunho] = React.useState<NovaSolicitacao>(RASCUNHO_VAZIO);

  const abasRef = React.useRef<(HTMLButtonElement | null)[]>([]);

  if (!temPermissao(sessao, "processos:ver")) return null;

  /** Setas do teclado navegam entre as abas (padrao WAI-ARIA de tablist). */
  function aoTeclar(evento: React.KeyboardEvent, indice: number) {
    const passo = evento.key === "ArrowRight" ? 1 : evento.key === "ArrowLeft" ? -1 : 0;
    if (passo === 0) return;

    evento.preventDefault();
    const proximo = (indice + passo + ABAS.length) % ABAS.length;
    const alvo = ABAS[proximo];
    if (!alvo) return;

    setAba(alvo.chave);
    abasRef.current[proximo]?.focus();
  }

  async function alternar(tarefa: Tarefa) {
    const novo = !tarefa.concluida;
    setTarefas((atuais) => alternarTarefa(atuais, tarefa.id)); // otimista
    toast(
      novo ? `Tarefa concluída: ${tarefa.texto}` : `Tarefa reaberta: ${tarefa.texto}`,
      novo ? "sucesso" : "atencao",
    );
    const r = await alternarTarefaAction(tarefa.id, novo);
    if (!r.ok) {
      setTarefas((atuais) => alternarTarefa(atuais, tarefa.id)); // desfaz
      toast(r.aviso ?? "Não foi possível atualizar a tarefa. Tente de novo.", "erro");
    }
  }

  function baixar(arquivo: Arquivo) {
    toast(`Baixando ${arquivo.nome} · ${arquivo.extensao}`, "primario");
  }

  /** Rejeita quando o envio falha: o rascunho fica intacto e o formulario avisa. */
  async function enviarSolicitacao(dados: NovaSolicitacao) {
    const r = await criarTicketAction(dados);
    if (!r.ok || !r.ticket) {
      toast(r.aviso ?? "Não conseguimos enviar sua solicitação. Nada foi perdido.", "erro");
      throw new Error(r.aviso ?? "falha ao enviar");
    }

    setTickets((atuais) => [r.ticket!, ...atuais]);
    setRascunho(RASCUNHO_VAZIO);
    toast(
      `Solicitação #${r.ticket.numero} enviada · o time Orbital foi avisado`,
      "sucesso",
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7">
      <header className="motion-safe:animate-rise">
        <h1 className="font-display text-[32px] font-bold text-txt-primary">
          Central de Processos
        </h1>
        <p className="mt-1 text-[13px] text-txt-muted">
          O que a Orbital e a {sessao.conta.nome} estão construindo juntas
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Seções da Central de Processos"
        className="mt-4.5 mb-5 flex gap-1.5 border-b border-borda"
      >
        {ABAS.map((item, i) => {
          const ativa = item.chave === aba;
          return (
            <button
              key={item.chave}
              ref={(el) => {
                abasRef.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`aba-${item.chave}`}
              aria-selected={ativa}
              // So a aba ativa tem painel montado: aria-controls apontando para
              // um id inexistente e atributo invalido (o leitor de tela erra).
              aria-controls={ativa ? `painel-${item.chave}` : undefined}
              tabIndex={ativa ? 0 : -1}
              onClick={() => setAba(item.chave)}
              onKeyDown={(e) => aoTeclar(e, i)}
              className={cn(
                "cursor-pointer border-b-2 px-3.5 py-2.5 text-[13px] transition-colors duration-150 ease-out",
                "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
                ativa
                  ? "border-primario font-semibold text-txt-primary"
                  : "border-transparent font-normal text-txt-muted hover:text-txt-primary",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`painel-${aba}`}
        aria-labelledby={`aba-${aba}`}
        tabIndex={0}
        className="focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2"
      >
        {aba === "projetos" && <AbaProjetos projetos={projetos} />}
        {aba === "tarefas" && <AbaTarefas tarefas={tarefas} onAlternar={alternar} />}
        {aba === "arquivos" && <AbaArquivos arquivos={arquivos} onBaixar={baixar} />}
        {aba === "solicitacoes" && (
          <AbaSolicitacoes
            tickets={tickets}
            rascunho={rascunho}
            onMudarRascunho={setRascunho}
            onEnviar={enviarSolicitacao}
          />
        )}
      </div>
    </div>
  );
}
