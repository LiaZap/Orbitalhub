"use client";

import * as React from "react";
import { Check } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { Botao } from "@/components/ui/button";
import { LabelCaps } from "@/components/ui/card";
import { Campo, Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import {
  cabeNaGrade,
  CANAL_SISTEMA_PADRAO,
  CANAL_WHATSAPP_PADRAO,
  DURACAO_PADRAO,
  DURACOES,
  duracaoTexto,
  LEMBRETE_PADRAO,
  OPCOES_DE_LEMBRETE,
  pessoaDaSessao,
  PESSOAS,
  podeFiltrarPorPessoa,
  ULTIMA_HORA,
  validarQuando,
  type NovoCompromisso,
  type QuandoLembrar,
} from "@/lib/mocks/agenda";
import { cn } from "@/lib/utils";

export interface ModalNovoCompromissoProps {
  aberto: boolean;
  onFechar: () => void;
  aoCriar: (dados: NovoCompromisso) => void;
}

/** Chip de escolha (participante, lembrete, canal) — mesmo padrao das outras telas. */
function chip(ativo: boolean): string {
  return cn(
    "flex cursor-pointer items-center gap-1.5 rounded-pill border px-3 py-1.5 text-[12px] font-medium",
    "transition-colors duration-150 ease-out",
    ativo
      ? "border-primario bg-primario/15 text-violet-soft"
      : "border-borda-2 text-txt-muted hover:border-borda-4 hover:text-txt-primary",
  );
}

/**
 * Novo compromisso.
 *
 * Regra de negocio (docs/regras-negocio.md secao 6): o modal SEMPRE pergunta o
 * lembrete, e "1 hora antes, por WhatsApp" ja nasce MARCADO.
 *
 * RBAC: o Vendedor so marca na PROPRIA agenda — ele nao ve (nem escolhe) as
 * outras pessoas. Dono e Gestor escolhem os participantes.
 */
export function ModalNovoCompromisso({
  aberto,
  onFechar,
  aoCriar,
}: ModalNovoCompromissoProps) {
  const { sessao, papel } = useSessao();
  const { toast } = useToast();

  // Iniciais, nunca primeiro nome: o Dono e "João" na sessao, mas o "João" da
  // lista de pessoas e o vendedor João Pereira. Sem isto o compromisso do Dono
  // nascia atribuido ao vendedor (src/lib/mocks/agenda.ts).
  const eu = pessoaDaSessao(sessao.usuario.iniciais, sessao.usuario.nome);
  const escolheParticipantes = podeFiltrarPorPessoa(papel);
  const naEquipe = PESSOAS.some((p) => p.chave === eu);

  const [titulo, setTitulo] = React.useState("");
  const [quando, setQuando] = React.useState("14/07/2026 10:00");
  const [duracao, setDuracao] = React.useState(DURACAO_PADRAO);
  // Quem nao esta na lista (o Dono) nao pre-marca ninguem: o compromisso fica
  // dele mesmo. Pre-marcar um vendedor colocaria o compromisso na agenda alheia.
  const [participantes, setParticipantes] = React.useState<readonly string[]>(
    naEquipe ? [eu] : [],
  );
  const [local, setLocal] = React.useState("");
  const [quandoLembrar, setQuandoLembrar] = React.useState<QuandoLembrar>(LEMBRETE_PADRAO);
  const [noSistema, setNoSistema] = React.useState(CANAL_SISTEMA_PADRAO);
  const [porWhatsApp, setPorWhatsApp] = React.useState(CANAL_WHATSAPP_PADRAO);

  const [erroTitulo, setErroTitulo] = React.useState<string>();
  const [erroQuando, setErroQuando] = React.useState<string>();

  function alternarParticipante(chave: string) {
    setParticipantes((atuais) =>
      atuais.includes(chave) ? atuais.filter((p) => p !== chave) : [...atuais, chave],
    );
  }

  function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const semTitulo = titulo.trim() === "";
    const agendado = validarQuando(quando);
    // O compromisso inteiro tem que caber na grade: "18:00 + 2 horas" terminaria
    // as 20h e o bloco seria desenhado fora da coluna do dia.
    const cabe = agendado ? cabeNaGrade(agendado.inicio, duracao) : false;

    setErroTitulo(semTitulo ? "Diga do que se trata o compromisso." : undefined);
    setErroQuando(
      !agendado
        ? "Use dd/mm/aaaa hh:mm, dentro da semana de 13 a 19 de julho de 2026, entre 8h e 19h."
        : !cabe
          ? `Com essa duração o compromisso passa das ${ULTIMA_HORA}h. Escolha outro horário ou uma duração menor.`
          : undefined,
    );

    if (semTitulo || !agendado || !cabe) {
      toast("Revise os campos destacados para continuar.", "atencao");
      return;
    }

    aoCriar({
      titulo,
      dia: agendado.dia,
      inicio: agendado.inicio,
      duracao,
      participantes: escolheParticipantes ? participantes : [eu],
      local,
      quandoLembrar,
      porWhatsApp,
      noSistema,
    });
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo="Novo compromisso"
      descricao="Todo compromisso avisa quem precisa estar lá — o lembrete já vem ligado."
      className="max-w-[460px]"
    >
      <form onSubmit={enviar} className="flex flex-col gap-3.5">
        <Campo label="Título" erro={erroTitulo}>
          <Input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ex.: Ligação com fornecedor"
            autoFocus
          />
        </Campo>

        <div className="grid grid-cols-[1.4fr_1fr] gap-2.5">
          <Campo label="Data e hora" erro={erroQuando}>
            <Input
              value={quando}
              onChange={(e) => setQuando(e.target.value)}
              placeholder="dd/mm/aaaa hh:mm"
              inputMode="numeric"
              className="tabular"
            />
          </Campo>

          <Campo label="Duração">
            <Select
              value={String(duracao)}
              onChange={(e) => setDuracao(Number(e.target.value))}
            >
              {DURACOES.map((opcao) => (
                <option key={opcao} value={opcao}>
                  {duracaoTexto(opcao)}
                </option>
              ))}
            </Select>
          </Campo>
        </div>

        {escolheParticipantes ? (
          <div role="group" aria-label="Participantes">
            <LabelCaps className="mb-1.5 block">PARTICIPANTES</LabelCaps>
            <div className="flex flex-wrap gap-1.5">
              {PESSOAS.map((pessoa) => (
                <button
                  key={pessoa.chave}
                  type="button"
                  onClick={() => alternarParticipante(pessoa.chave)}
                  aria-pressed={participantes.includes(pessoa.chave)}
                  className={chip(participantes.includes(pessoa.chave))}
                >
                  {pessoa.chave}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <LabelCaps className="mb-1.5 block">PARTICIPANTES</LabelCaps>
            <p className="rounded-controle border border-borda-2 bg-deep px-3 py-2.5 text-[12.5px] text-txt-soft">
              Só você. Este compromisso entra na sua agenda.
            </p>
          </div>
        )}

        <div>
          <LabelCaps className="mb-1.5 block">
            VINCULAR CONTATO DO WHATSAPP{" "}
            <span className="font-normal tracking-normal text-txt-faint">(opcional)</span>
          </LabelCaps>
          <p className="rounded-controle border border-borda-2 bg-deep px-3 py-2.5 text-[12.5px] text-txt-faint">
            Nenhum contato vinculado — para vincular, use “+ Agendar” dentro da conversa.
          </p>
        </div>

        <Campo label="Local ou link">
          <Input
            value={local}
            onChange={(e) => setLocal(e.target.value)}
            placeholder="Endereço ou link da reunião"
          />
        </Campo>

        <div className="rounded-card border border-primario/30 bg-primario/8 px-3.5 py-3">
          <LabelCaps className="mb-2 block font-semibold text-violet-soft">LEMBRETE</LabelCaps>

          <div role="group" aria-label="Quando lembrar" className="mb-2.5 flex flex-wrap gap-1.5">
            {OPCOES_DE_LEMBRETE.map((opcao) => (
              <button
                key={opcao.chave}
                type="button"
                onClick={() => setQuandoLembrar(opcao.chave)}
                aria-pressed={quandoLembrar === opcao.chave}
                className={chip(quandoLembrar === opcao.chave)}
              >
                {opcao.rotulo}
              </button>
            ))}
          </div>

          <div role="group" aria-label="Por onde avisar" className="flex flex-wrap gap-1.5">
            <BotaoCanal
              rotulo="Notificação no sistema"
              ativo={noSistema}
              onClick={() => setNoSistema((atual) => !atual)}
            />
            <BotaoCanal
              rotulo="Mensagem no WhatsApp"
              ativo={porWhatsApp}
              onClick={() => setPorWhatsApp((atual) => !atual)}
            />
          </div>
        </div>

        <Botao type="submit" tamanho="lg" className="mt-1 w-full">
          Criar compromisso
        </Botao>
      </form>
    </Modal>
  );
}

function BotaoCanal({
  rotulo,
  ativo,
  onClick,
}: {
  rotulo: string;
  ativo: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={ativo} className={chip(ativo)}>
      {ativo && <Check className="size-3" strokeWidth={1.5} aria-hidden="true" />}
      {rotulo}
    </button>
  );
}
