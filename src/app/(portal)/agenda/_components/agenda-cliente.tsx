"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { criarCompromissoAction } from "@/lib/actions/agenda";
import { temPermissao } from "@/lib/auth/permissoes";
import {
  aplicaFiltroDePessoa,
  compromissosVisiveis,
  criarCompromisso,
  emOrdem,
  ESTILO_TIPO,
  LEGENDA,
  lembreteMock,
  MES_ROTULO,
  QUANDO_LEMBRAR_MIN,
  pessoaDaSessao,
  PESSOAS,
  PESSOA_TODOS,
  podeFiltrarPorPessoa,
  SEMANA_ROTULO,
  TODAS_AS_PESSOAS,
  VISOES,
  VISAO_PADRAO,
  type Compromisso,
  type NovoCompromisso,
  type VisaoAgenda,
} from "@/lib/mocks/agenda";
import { cn } from "@/lib/utils";
import { ModalNovoCompromisso } from "./modal-novo-compromisso";
import { PainelHoje } from "./painel-hoje";
import { useAgora } from "./usar-agora";
import { VisaoDia } from "./visao-dia";
import { VisaoLista } from "./visao-lista";
import { VisaoMes } from "./visao-mes";
import { VisaoSemana } from "./visao-semana";

export interface AgendaClienteProps {
  compromissosIniciais: readonly Compromisso[];
}

const SUBTITULO: Record<VisaoAgenda, string> = {
  mes: MES_ROTULO,
  semana: SEMANA_ROTULO,
  dia: "Segunda-feira, 13 de julho de 2026",
  lista: SEMANA_ROTULO,
};

/**
 * Agenda & Lembretes (CLIENT).
 *
 * RBAC: o recorte NAO e copiado para o estado — e derivado (useMemo) do papel de
 * `useSessao()`. O segmented "VER COMO" da topbar troca a persona em runtime, e
 * estado copiado envelheceria: o Vendedor acabaria vendo a agenda alheia. Pelo
 * mesmo motivo o filtro por pessoa e IGNORADO quando o papel nao pode filtrar.
 */
export function AgendaCliente({ compromissosIniciais }: AgendaClienteProps) {
  const { sessao, papel } = useSessao();
  const { toast } = useToast();
  const agora = useAgora();

  const [itens, setItens] = React.useState<readonly Compromisso[]>(compromissosIniciais);
  const [visao, setVisao] = React.useState<VisaoAgenda>(VISAO_PADRAO);
  const [pessoa, setPessoa] = React.useState<string>(TODAS_AS_PESSOAS);
  const [modalAberto, setModalAberto] = React.useState(false);
  const [enviando, setEnviando] = React.useState<string | null>(null);

  // Quem sou eu DENTRO da agenda. Resolvido pelas iniciais, nunca pelo primeiro
  // nome: "João" e o Dono (João Melo) E o vendedor João Pereira (src/lib/mocks/agenda.ts).
  const eu = pessoaDaSessao(sessao.usuario.iniciais, sessao.usuario.nome);
  const comFiltro = podeFiltrarPorPessoa(papel);
  const pessoaAtiva = comFiltro ? pessoa : TODAS_AS_PESSOAS;

  const visiveis = React.useMemo(
    () => compromissosVisiveis(papel, eu, itens),
    [papel, eu, itens],
  );
  const listados = React.useMemo(
    () => emOrdem(aplicaFiltroDePessoa(visiveis, pessoaAtiva)),
    [visiveis, pessoaAtiva],
  );

  if (!temPermissao(sessao, "agenda:ver")) return null;

  async function enviarLembrete(compromisso: Compromisso) {
    setEnviando(compromisso.id);
    try {
      await lembreteMock.enviarAgora(compromisso);
      const destino = compromisso.pessoa === PESSOA_TODOS ? "a equipe" : compromisso.pessoa;
      toast(`Lembrete enviado por WhatsApp para ${destino}`, "sucesso");
    } catch {
      toast("Não foi possível enviar o lembrete. Tente de novo.", "erro");
    } finally {
      setEnviando(null);
    }
  }

  async function criar(dados: NovoCompromisso) {
    const novo = criarCompromisso(dados, eu);
    // Otimista: aparece na hora; a action persiste no banco.
    setItens((atuais) => [...atuais, novo]);
    // Sem isto, criar um compromisso com o filtro em outra pessoa o esconderia
    // no mesmo instante em que o toast diz que ele foi criado.
    setPessoa(TODAS_AS_PESSOAS);
    setModalAberto(false);
    toast(`Compromisso criado · lembrete ${novo.lembrete}`, "sucesso");

    const r = await criarCompromissoAction(novo, {
      offsetMin: QUANDO_LEMBRAR_MIN[dados.quandoLembrar],
      whatsapp: dados.porWhatsApp,
      sistema: dados.noSistema,
    });
    if (!r.ok) {
      // desfaz o otimista
      setItens((atuais) => atuais.filter((c) => c.id !== novo.id));
      toast(r.aviso ?? "Não foi possível salvar o compromisso. Tente de novo.", "erro");
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1320px] px-8 py-7">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">
            Agenda &amp; Lembretes
          </h1>
          <p className="mt-1 text-[13px] text-txt-muted">{SUBTITULO[visao]}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Como ver a agenda"
            className="flex gap-0.5 rounded-controle border border-borda bg-surface p-[3px]"
          >
            {VISOES.map((opcao) => (
              <button
                key={opcao.chave}
                type="button"
                onClick={() => setVisao(opcao.chave)}
                aria-pressed={visao === opcao.chave}
                className={cn(
                  "cursor-pointer rounded-controle px-3 py-1.5 text-[12px] font-semibold",
                  "transition-colors duration-150 ease-out",
                  visao === opcao.chave
                    ? "bg-primario text-sobre-solido"
                    : "text-txt-muted hover:text-txt-primary",
                )}
              >
                {opcao.rotulo}
              </button>
            ))}
          </div>

          {/* Filtro por pessoa: SO Dono e Gestor (docs/rbac.md). O Vendedor nem ve. */}
          {comFiltro && (
            <div role="group" aria-label="Filtrar por pessoa" className="flex gap-1">
              <BotaoPessoa
                rotulo="Todos"
                iniciais="∗"
                ativo={pessoaAtiva === TODAS_AS_PESSOAS}
                onClick={() => setPessoa(TODAS_AS_PESSOAS)}
              />
              {PESSOAS.map((p) => (
                <BotaoPessoa
                  key={p.chave}
                  rotulo={p.nome}
                  iniciais={p.iniciais}
                  ativo={pessoaAtiva === p.chave}
                  onClick={() => setPessoa(p.chave)}
                />
              ))}
            </div>
          )}

          <Botao onClick={() => setModalAberto(true)}>
            <Plus strokeWidth={1.5} aria-hidden="true" />
            Novo compromisso
          </Botao>
        </div>
      </header>

      <ul className="mb-3.5 flex flex-wrap gap-3.5">
        {LEGENDA.map((item) => (
          <li
            key={item.tipo}
            className="flex items-center gap-1.5 text-[11.5px] text-txt-muted"
          >
            <span
              aria-hidden="true"
              className={cn("size-2 rounded-pill", ESTILO_TIPO[item.tipo].dot)}
            />
            {item.rotulo}
          </li>
        ))}
      </ul>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_270px]">
        <div className="min-w-0 motion-safe:animate-rise">
          {listados.length === 0 ? (
            <Vazio comFiltro={comFiltro} onNovo={() => setModalAberto(true)} />
          ) : (
            <>
              {visao === "semana" && <VisaoSemana itens={listados} />}
              {visao === "mes" && <VisaoMes itens={listados} />}
              {visao === "dia" && <VisaoDia itens={listados} agora={agora} />}
              {visao === "lista" && <VisaoLista itens={listados} />}
            </>
          )}
        </div>

        <PainelHoje
          itens={listados}
          agora={agora}
          enviando={enviando}
          onEnviarLembrete={enviarLembrete}
        />
      </div>

      {modalAberto && (
        <ModalNovoCompromisso
          aberto
          onFechar={() => setModalAberto(false)}
          aoCriar={criar}
        />
      )}
    </div>
  );
}

function BotaoPessoa({
  rotulo,
  iniciais,
  ativo,
  onClick,
}: {
  rotulo: string;
  iniciais: string;
  ativo: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={rotulo}
      aria-label={`Ver a agenda de ${rotulo}`}
      aria-pressed={ativo}
      className={cn(
        "size-8 cursor-pointer rounded-pill border text-[10px] font-semibold",
        "transition-colors duration-150 ease-out",
        ativo
          ? "border-primario/60 bg-primario/25 text-violet-soft"
          : "border-borda bg-surface text-txt-muted hover:text-txt-primary",
      )}
    >
      {iniciais}
    </button>
  );
}

function Vazio({ comFiltro, onNovo }: { comFiltro: boolean; onNovo: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-card border border-borda bg-surface px-8 py-14 text-center">
      <AnelOrbital tamanho={64}>
        <span className="text-[22px]">🛰️</span>
      </AnelOrbital>
      <div>
        <p className="font-display text-[17px] font-medium text-txt-primary">
          Semana livre por aqui
        </p>
        <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-txt-muted">
          {comFiltro
            ? "Nenhum compromisso nesta semana para quem você escolheu. Marque o primeiro — o lembrete sai por WhatsApp."
            : "Nenhum compromisso nesta semana. Marque o primeiro — o lembrete sai por WhatsApp na hora certa."}
        </p>
      </div>
      <Botao onClick={onNovo}>
        <Plus strokeWidth={1.5} aria-hidden="true" />
        Novo compromisso
      </Botao>
    </div>
  );
}
