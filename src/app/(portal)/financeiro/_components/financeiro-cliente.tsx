"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";
import { LabelCaps } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import {
  criarEmpresaAction,
  criarLancamentoAction,
  emitirNotasAction,
  marcarPagoAction,
  salvarSaldoAction,
  vincularContaAction,
} from "@/lib/actions/financeiro";
import { temPermissao } from "@/lib/auth/permissoes";
import {
  contasVisiveis,
  DETALHE_SALDO_MANUAL,
  linhasDaFolha,
  marcarEmitidas,
  moeda,
  PERCENTUAL_PADRAO,
  resumoDoMes,
  rotuloDaLoja,
  TODAS,
  type Conta,
  type Empresa,
  type FiltroConta,
  type FiltroLoja,
  type Funcionario,
  type NotaFiscal,
  type NovaEmpresa,
  type NovoLancamento,
  type PercentualComissao,
} from "@/lib/mocks/financeiro";
import { AbaContas } from "./aba-contas";
import { AbaEmpresas } from "./aba-empresas";
import { AbaFolha } from "./aba-folha";
import { AbaNotasFiscais } from "./aba-notas-fiscais";
import { AbaVisaoGeral } from "./aba-visao-geral";
import { Chip, chipClasse } from "./chip";
import { ModalNovaEmpresa } from "./modal-nova-empresa";
import { ModalNovoLancamento } from "./modal-novo-lancamento";

type Aba = "visao" | "contas" | "folha" | "nfe" | "empresas";

const ABAS: readonly { chave: Aba; titulo: string }[] = [
  { chave: "visao", titulo: "Visão geral" },
  { chave: "contas", titulo: "Contas" },
  { chave: "folha", titulo: "Folha & Comissões" },
  { chave: "nfe", titulo: "Notas fiscais" },
  { chave: "empresas", titulo: "Empresas & Lojas" },
];

export interface FinanceiroClienteProps {
  empresasIniciais: readonly Empresa[];
  contasIniciais: readonly Conta[];
  pagasIniciais: Record<string, boolean>;
  funcionariosIniciais: readonly Funcionario[];
  notasIniciais: readonly NotaFiscal[];
}

/**
 * Financeiro — a tela mais densa do portal. Cinco abas, um seletor de loja
 * (multi-CNPJ) que filtra TUDO e um percentual de comissao que recalcula a folha,
 * o DRE, as saidas e o resultado na hora.
 *
 * RBAC: modulo do DONO (docs/rbac.md). O page.tsx (server) ja barrou o acesso;
 * a guarda abaixo cobre a troca de persona pelo "VER COMO" da topbar, que
 * acontece em runtime, sem recarregar a pagina.
 */
export function FinanceiroCliente({
  empresasIniciais,
  contasIniciais,
  pagasIniciais,
  funcionariosIniciais,
  notasIniciais,
}: FinanceiroClienteProps) {
  const { sessao } = useSessao();
  const { toast } = useToast();

  const [aba, setAba] = React.useState<Aba>("visao");
  const [loja, setLoja] = React.useState<FiltroLoja>(TODAS);

  const [empresas, setEmpresas] = React.useState<readonly Empresa[]>(empresasIniciais);
  const [contas, setContas] = React.useState<readonly Conta[]>(contasIniciais);
  const [pagas, setPagas] = React.useState<Record<string, boolean>>({ ...pagasIniciais });
  const [filtroConta, setFiltroConta] = React.useState<FiltroConta>("Todas");
  const [percentual, setPercentual] = React.useState<PercentualComissao>(PERCENTUAL_PADRAO);
  const [notas, setNotas] = React.useState<readonly NotaFiscal[]>(notasIniciais);

  const [modalLancamento, setModalLancamento] = React.useState(false);
  const [modalEmpresa, setModalEmpresa] = React.useState(false);

  const podeVer = temPermissao(sessao, "financeiro:ver");

  // O Gestor e o Vendedor nao tem este modulo. O servidor ja barra a URL direta;
  // isto cobre a troca de persona em runtime pelo segmented da topbar.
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
            O financeiro é visível apenas para o dono da conta.
          </p>
        </div>
      </div>
    );
  }

  const rotuloLoja = rotuloDaLoja(empresas, loja);
  const resumo = resumoDoMes(empresas, funcionariosIniciais, loja, percentual);
  const linhas = linhasDaFolha(funcionariosIniciais, loja, percentual);
  const contasDaTela = contasVisiveis(contas, loja, filtroConta);

  /* ---------------- Contas ---------------- */

  async function alternarPagamento(conta: Conta) {
    const jaPaga = Boolean(pagas[conta.id]);
    const novo = !jaPaga;
    setPagas((atuais) => ({ ...atuais, [conta.id]: novo }));
    toast(
      jaPaga
        ? `${conta.descricao} voltou para pendente`
        : conta.tipo === "receber"
          ? `Recebimento confirmado · ${moeda(conta.valor)}`
          : `Conta marcada como paga · ${moeda(conta.valor)}`,
      jaPaga ? "atencao" : "sucesso",
    );
    const r = await marcarPagoAction(conta.id, novo);
    if (!r.ok) {
      setPagas((atuais) => ({ ...atuais, [conta.id]: jaPaga })); // desfaz
      toast(r.aviso ?? "Não foi possível atualizar o pagamento.", "erro");
    }
  }

  async function lancar(dados: NovoLancamento) {
    const r = await criarLancamentoAction(dados);
    if (!r.ok || !r.conta) {
      toast(r.aviso ?? "Não foi possível registrar o lançamento.", "erro");
      return;
    }
    setContas((atuais) => [r.conta!, ...atuais]);
    setModalLancamento(false);
    setAba("contas");
    setFiltroConta("Todas");

    const comLembrete =
      dados.lembrete === "Sem lembrete" ? "" : ` · lembrete ${dados.lembrete}, por WhatsApp`;
    toast(
      `${dados.tipo === "pagar" ? "Despesa" : "Receita"} registrada${comLembrete}`,
      "sucesso",
    );
  }

  /* ---------------- Folha ---------------- */

  function trocarPercentual(novo: PercentualComissao) {
    setPercentual(novo);
    toast(`Comissão agora é ${novo}% das vendas · folha recalculada`, "sucesso");
  }

  /* ---------------- Notas fiscais ---------------- */

  async function emitirNotas(numeros: readonly string[]): Promise<boolean> {
    const r = await emitirNotasAction(numeros);
    if (!r.ok) {
      toast(r.aviso ?? "Não foi possível emitir as notas. Tente de novo.", "erro");
      return false;
    }
    setNotas((atuais) => marcarEmitidas(atuais, numeros));
    return true;
  }

  /* ---------------- Empresas & saldos ---------------- */

  async function salvarSaldo(empresaId: string, indice: number, saldo: number) {
    const anterior = empresas;
    setEmpresas((atuais) =>
      atuais.map((e) =>
        e.id !== empresaId
          ? e
          : { ...e, bancos: e.bancos.map((b, i) => (i === indice ? { ...b, saldo } : b)) },
      ),
    );
    toast("Saldo atualizado · o saldo em caixa já reflete o novo valor", "sucesso");
    const r = await salvarSaldoAction(empresaId, indice, saldo);
    if (!r.ok) {
      setEmpresas(anterior);
      toast(r.aviso ?? "Não foi possível salvar o saldo. Tente de novo.", "erro");
    }
  }

  async function vincularConta(empresaId: string, banco: string, saldo: number) {
    const anterior = empresas;
    setEmpresas((atuais) =>
      atuais.map((e) =>
        e.id !== empresaId
          ? e
          : { ...e, bancos: [...e.bancos, { banco, detalhe: DETALHE_SALDO_MANUAL, saldo }] },
      ),
    );
    toast(`Conta vinculada · saldo manual de ${moeda(saldo)}`, "sucesso");
    const r = await vincularContaAction(empresaId, banco, saldo);
    if (!r.ok) {
      setEmpresas(anterior);
      toast(r.aviso ?? "Não foi possível vincular a conta. Tente de novo.", "erro");
    }
  }

  async function cadastrarEmpresa(dados: NovaEmpresa) {
    const r = await criarEmpresaAction(dados);
    if (!r.ok || !r.empresa) {
      toast(r.aviso ?? "Não foi possível cadastrar a empresa.", "erro");
      return;
    }
    setEmpresas((atuais) => [...atuais, r.empresa!]);
    setModalEmpresa(false);
    toast(`${r.empresa.nome} cadastrada · já aparece no seletor de loja`, "sucesso");
  }

  return (
    <div className="mx-auto w-full max-w-[1280px] px-8 py-7">
      <header className="mb-4.5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">Financeiro</h1>
          <p className="mt-1 text-[13px] text-txt-muted">
            Caixa, contas, folha e notas · o dinheiro da {sessao.conta.nome} em uma órbita só
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div role="tablist" aria-label="Seções do financeiro" className="flex flex-wrap gap-1.5">
            {ABAS.map((item) => {
              const ativa = aba === item.chave;
              return (
                <button
                  key={item.chave}
                  type="button"
                  role="tab"
                  id={`aba-${item.chave}`}
                  aria-selected={ativa}
                  aria-controls={`painel-${item.chave}`}
                  onClick={() => setAba(item.chave)}
                  className={chipClasse(ativa)}
                >
                  {item.titulo}
                </button>
              );
            })}
          </div>

          <Botao className="ml-1" onClick={() => setModalLancamento(true)}>
            <Plus strokeWidth={1.5} aria-hidden="true" />
            Novo lançamento
          </Botao>
        </div>
      </header>

      <div className="mb-4.5 flex flex-wrap items-center gap-2">
        <LabelCaps id="rotulo-loja">Loja</LabelCaps>
        <div className="flex flex-wrap gap-1.5" role="group" aria-labelledby="rotulo-loja">
          <Chip ativo={loja === TODAS} onClick={() => setLoja(TODAS)}>
            Todas as lojas
          </Chip>
          {empresas.map((empresa) => (
            <Chip
              key={empresa.id}
              ativo={loja === empresa.chave}
              onClick={() => setLoja(empresa.chave)}
            >
              {empresa.nome}
            </Chip>
          ))}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`painel-${aba}`}
        aria-labelledby={`aba-${aba}`}
        tabIndex={-1}
        className="focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2"
      >
        {aba === "visao" && (
          <AbaVisaoGeral resumo={resumo} rotuloLoja={rotuloLoja} loja={loja} />
        )}

        {aba === "contas" && (
          <AbaContas
            contas={contasDaTela}
            empresas={empresas}
            pagas={pagas}
            filtro={filtroConta}
            onFiltrar={setFiltroConta}
            onAlternarPagamento={alternarPagamento}
            onNovoLancamento={() => setModalLancamento(true)}
          />
        )}

        {aba === "folha" && (
          <AbaFolha
            linhas={linhas}
            percentual={percentual}
            rotuloLoja={rotuloLoja}
            folhaVazia={funcionariosIniciais.length === 0}
            onTrocarPercentual={trocarPercentual}
          />
        )}

        {aba === "nfe" && <AbaNotasFiscais notas={notas} onEmitir={emitirNotas} />}

        {aba === "empresas" && (
          <AbaEmpresas
            empresas={empresas}
            onSalvarSaldo={salvarSaldo}
            onVincularConta={vincularConta}
            onNovaEmpresa={() => setModalEmpresa(true)}
          />
        )}
      </div>

      <ModalNovoLancamento
        aberto={modalLancamento}
        empresas={empresas}
        lojaSelecionada={loja}
        onFechar={() => setModalLancamento(false)}
        onSalvar={lancar}
      />

      <ModalNovaEmpresa
        aberto={modalEmpresa}
        onFechar={() => setModalEmpresa(false)}
        onSalvar={cadastrarEmpresa}
      />
    </div>
  );
}
