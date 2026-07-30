"use client";

import * as React from "react";

import { useSessao } from "@/components/providers/sessao-provider";
import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { CardKpi } from "@/components/ui/card-kpi";
import { Tabela, type ColunaTabela } from "@/components/ui/tabela";
import { useToast } from "@/components/ui/toast";
import { marcarFaturaPagaAction } from "@/lib/actions/central";
import { mrrEmAtraso, type ContaCliente, type StatusFatura, type StatusPagamento } from "@/lib/mocks/central";

/**
 * Tabela<T> exige `T extends Record<string, unknown>`; a interface ContaCliente
 * (central.ts) nao tem index signature. Espelhamos como type alias local — mesmo
 * padrao das outras telas (ex.: galeria redeclara Vendedor extends Record).
 */
type LinhaConta = { [K in keyof ContaCliente]: ContaCliente[K] };

/** R$ sem centavos — os MRR da Central sao inteiros ("R$ 5.650"). */
const moeda = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

const TOM_FATURA: Record<StatusFatura, "sucesso" | "atencao" | "erro"> = {
  Paga: "sucesso",
  Aberta: "atencao",
  Atrasada: "erro",
};

const TOM_PAGAMENTO: Record<StatusPagamento, "sucesso" | "erro"> = {
  "Em dia": "sucesso",
  Atrasado: "erro",
};

/** Numero da fatura — mesmo formato do prototipo: FAT-<mes>-<iniciais>. */
const numeroFatura = (conta: ContaCliente) => `FAT-07-${conta.iniciais}`;

/** Avatar translucido da conta (cor da marca a 15% de alfa + iniciais). */
function AvatarConta({ conta }: { conta: LinhaConta }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className="flex size-[30px] shrink-0 items-center justify-center rounded-pill text-[11px] font-semibold"
        style={{
          background: `color-mix(in srgb, ${conta.cor} 15%, transparent)`,
          color: conta.cor,
        }}
      >
        {conta.iniciais}
      </span>
      <span className="truncate font-semibold text-txt-primary">{conta.nome}</span>
    </span>
  );
}

export interface FaturamentoClienteProps {
  contas: readonly ContaCliente[];
  /** MRR total da agência (mrrTotal(contas) do central.ts) — a soma das
   *  assinaturas não muda com o status da fatura. */
  mrrTotal: number;
}

/**
 * Faturamento da agencia — assinaturas do Orbital Hub + faturas do mes por conta.
 *
 * RBAC: tela EXCLUSIVA da Equipe Orbital (docs/rbac.md). Como a sessao mock e
 * sempre o Dono, o servidor nao guarda (loop com o Shell); a guarda e aqui.
 * Quando o login real existir, getSessao devolve o papel e a page guarda no servidor.
 */
export function FaturamentoCliente({ contas: contasIniciais, mrrTotal }: FaturamentoClienteProps) {
  const { papel } = useSessao();
  const { toast } = useToast();
  const [contas, setContas] = React.useState<readonly ContaCliente[]>(contasIniciais);

  if (papel !== "orbital") return null;

  // KPIs iguais ao prototipo (admFatKpis): MRR, contas em dia, MRR em atraso e
  // churn. Derivados do ESTADO LOCAL -> recalculam ao "marcar paga" (em dia sobe,
  // em atraso zera). "Em atraso" usa a mesma regra de mrrEmAtraso, agora sobre o
  // estado `contas` (lista que veio do DB via listarContasClientes).
  const emDia = contas.filter((c) => c.pagamento === "Em dia").length;
  const emAtraso = mrrEmAtraso(contas);
  const kpis = [
    { label: "MRR", valor: moeda(mrrTotal) },
    { label: "Em dia", valor: `${emDia} de ${contas.length}` },
    { label: "Em atraso", valor: moeda(emAtraso) },
    { label: "Churn (90d)", valor: "0%" }, // literal do prototipo (sem coerencia cruzada)
  ];

  function cobrar(conta: LinhaConta) {
    toast(`Cobranca enviada por WhatsApp para ${conta.nome}`, "sucesso");
  }

  async function marcarPaga(conta: LinhaConta) {
    const anterior = contas;
    setContas((atuais) =>
      atuais.map((c) =>
        c.id === conta.id
          ? { ...c, fatura: "Paga", pagamento: "Em dia", faturaVenc: "paga agora" }
          : c,
      ),
    );
    toast(`Fatura de ${conta.nome} marcada como paga · ${moeda(conta.mrr)}`, "sucesso");
    const r = await marcarFaturaPagaAction(conta.id);
    if (!r.ok) {
      setContas(anterior);
      toast(r.aviso ?? "Não foi possível marcar a fatura. Tente de novo.", "erro");
    }
  }

  const colunasAssinaturas: readonly ColunaTabela<LinhaConta>[] = [
    { chave: "nome", titulo: "Conta", ordenavel: true, render: (c) => <AvatarConta conta={c} /> },
    {
      chave: "plano",
      titulo: "Plano",
      ordenavel: true,
      render: (c) => <span className="text-txt-soft">{c.plano}</span>,
    },
    {
      chave: "mrr",
      titulo: "Valor/mês",
      ordenavel: true,
      alinhamento: "direita",
      render: (c) => <span className="tabular text-txt-primary">{moeda(c.mrr)}/mês</span>,
    },
    {
      chave: "proximaCobranca",
      titulo: "Próxima cobrança",
      render: (c) => <span className="text-txt-muted">{c.proximaCobranca}</span>,
    },
    {
      chave: "pagamento",
      titulo: "Status",
      ordenavel: true,
      render: (c) => (
        <Badge tom={TOM_PAGAMENTO[c.pagamento]} comDot>
          {c.pagamento}
        </Badge>
      ),
    },
  ];

  const colunasFaturas: readonly ColunaTabela<LinhaConta>[] = [
    {
      chave: "id",
      titulo: "Fatura",
      render: (c) => <span className="tabular text-txt-muted">{numeroFatura(c)}</span>,
    },
    { chave: "nome", titulo: "Conta", ordenavel: true, render: (c) => <AvatarConta conta={c} /> },
    {
      chave: "faturaVenc",
      titulo: "Vencimento",
      render: (c) => <span className="text-txt-muted">{c.faturaVenc}</span>,
    },
    {
      chave: "mrr",
      titulo: "Valor",
      ordenavel: true,
      alinhamento: "direita",
      render: (c) => <span className="tabular font-semibold text-txt-primary">{moeda(c.mrr)}</span>,
    },
    {
      chave: "fatura",
      titulo: "Status",
      ordenavel: true,
      render: (c) => (
        <Badge tom={TOM_FATURA[c.fatura]} comDot>
          {c.fatura}
        </Badge>
      ),
    },
    {
      // `segmento` e so um id de coluna distinto — esta coluna nao ordena, so age.
      chave: "segmento",
      titulo: "Ações",
      alinhamento: "direita",
      render: (c) =>
        c.fatura === "Paga" ? (
          <span className="text-[12px] text-txt-faint">— paga</span>
        ) : (
          <span className="flex justify-end gap-1.5">
            <Botao
              variante="secundario"
              tamanho="sm"
              className="border-sucesso/50 text-sucesso hover:border-sucesso hover:bg-sucesso/10 hover:text-sucesso"
              onClick={() => cobrar(c)}
            >
              Cobrar por WhatsApp
            </Botao>
            <Botao
              variante="secundario"
              tamanho="sm"
              className="text-txt-muted hover:text-txt-primary"
              onClick={() => marcarPaga(c)}
            >
              Marcar paga
            </Botao>
          </span>
        ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7">
      <header className="motion-safe:animate-rise">
        <h1 className="font-display text-[32px] font-bold text-txt-primary">
          Faturamento da agência
        </h1>
        <p className="mt-1 text-[13px] text-txt-muted">Assinaturas do Orbital Hub por conta</p>
      </header>

      <div className="mt-5.5 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {kpis.map((k, i) => (
          <CardKpi key={k.label} label={k.label} valor={k.valor} indice={i} />
        ))}
      </div>

      <section className="mt-6 motion-safe:animate-rise">
        <h2 className="mb-3 font-display text-[17px] font-medium text-txt-primary">Assinaturas</h2>
        <Tabela
          colunas={colunasAssinaturas}
          itens={contas}
          chaveDe={(c) => c.id}
          vazio="Nenhuma assinatura ativa por aqui."
        />
      </section>

      <section className="mt-6 motion-safe:animate-rise">
        <h2 className="mb-3 font-display text-[17px] font-medium text-txt-primary">
          Faturas de julho
        </h2>
        <Tabela
          colunas={colunasFaturas}
          itens={contas}
          chaveDe={(c) => c.id}
          vazio="Nenhuma fatura em julho."
        />
      </section>
    </div>
  );
}
