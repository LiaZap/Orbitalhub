"use client";

import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescricao, CardTitulo, LabelCaps } from "@/components/ui/card";
import {
  kpisDaFolha,
  metasDoMes,
  moeda,
  PAGAMENTO_DA_FOLHA,
  PERCENTUAIS,
  totalDaFolha,
  type LinhaFolha,
  type PercentualComissao,
} from "@/lib/mocks/financeiro";
import { Chip } from "./chip";

export interface AbaFolhaProps {
  linhas: readonly LinhaFolha[];
  percentual: PercentualComissao;
  rotuloLoja: string;
  /** Folha da conta inteira vazia (ninguém cadastrado) — não é só a loja filtrada. */
  folhaVazia: boolean;
  onTrocarPercentual: (percentual: PercentualComissao) => void;
}

/**
 * Folha & Comissoes. A comissao e o percentual configuravel (3/5/7%) sobre as
 * VENDAS ATRIBUIDAS de cada vendedor — as mesmas da tela Equipe. Trocar o
 * percentual recalcula a folha, o DRE e o resultado do mes na hora.
 */
export function AbaFolha({
  linhas,
  percentual,
  rotuloLoja,
  folhaVazia,
  onTrocarPercentual,
}: AbaFolhaProps) {
  const kpis = kpisDaFolha(linhas, percentual, rotuloLoja);
  const metas = metasDoMes(linhas);
  const total = totalDaFolha(linhas);

  // Loja recem-cadastrada ainda nao tem ninguem na folha: tabela vazia so com
  // cabecalho seria um beco sem saida. Estado vazio com personalidade.
  if (linhas.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-card border border-borda bg-surface px-8 py-14 text-center motion-safe:animate-rise">
        <AnelOrbital tamanho={64}>
          <span className="text-[22px]" aria-hidden="true">
            🛰️
          </span>
        </AnelOrbital>
        <div className="space-y-1.5">
          <p className="font-display text-[17px] font-medium text-txt-primary">
            {folhaVazia ? "Ninguém na folha ainda" : "Ninguém na folha desta loja"}
          </p>
          <p className="mx-auto max-w-sm text-[13px] leading-relaxed text-txt-muted">
            {folhaVazia
              ? "A folha aparece aqui assim que sua equipe estiver cadastrada. Cada pessoa entra com o salário base e a comissão sobre as vendas do mês."
              : `Nenhum funcionário está vinculado a ${rotuloLoja}. Troque o seletor de loja ali em cima para ver a folha de quem já está no time.`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
        {kpis.map((kpi, i) => (
          <Card
            key={kpi.label}
            className="flex flex-col gap-0.5 px-5 py-4.5 motion-safe:animate-rise"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <LabelCaps>{kpi.label}</LabelCaps>
            <p className="tabular font-display text-[28px] leading-tight font-bold text-txt-primary">
              {kpi.valor}
            </p>
            <p className="text-[12px] text-txt-muted">{kpi.sub}</p>
          </Card>
        ))}
      </div>

      <div className="grid items-start gap-4 lg:[grid-template-columns:2fr_1fr]">
        <Card className="overflow-hidden p-0 motion-safe:animate-rise">
          <div className="border-b border-borda px-5 py-4">
            <CardTitulo>Folha de julho · pagamento em {PAGAMENTO_DA_FOLHA}</CardTitulo>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-borda">
                  <th
                    scope="col"
                    className="px-5 py-2.5 text-left text-[11px] font-medium tracking-[0.05em] text-txt-muted uppercase"
                  >
                    Funcionário
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-2.5 text-left text-[11px] font-medium tracking-[0.05em] text-txt-muted uppercase"
                  >
                    Salário base
                  </th>
                  <th
                    scope="col"
                    title="Percentual sobre as vendas atribuídas no mês"
                    className="px-5 py-2.5 text-left text-[11px] font-medium tracking-[0.05em] text-txt-muted uppercase"
                  >
                    Comissão
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-2.5 text-left text-[11px] font-medium tracking-[0.05em] text-txt-muted uppercase"
                  >
                    Total
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-2.5 text-left text-[11px] font-medium tracking-[0.05em] text-txt-muted uppercase"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {linhas.map(({ funcionario, comissao, total: totalLinha }) => (
                  <tr
                    key={funcionario.nome}
                    className="border-b border-hairline transition-colors duration-150 last:border-0 hover:bg-elevated"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="flex size-8 shrink-0 items-center justify-center rounded-pill text-[11.5px] font-semibold"
                          style={{
                            background: `color-mix(in srgb, ${funcionario.cor} 15%, transparent)`,
                            color: funcionario.cor,
                          }}
                        >
                          {funcionario.iniciais}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-semibold text-txt-primary">
                            {funcionario.nome}
                          </span>
                          <span className="block text-[10.5px] text-txt-muted">
                            {funcionario.cargo}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="tabular px-5 py-3 text-txt-soft">
                      {moeda(funcionario.salarioBase)}
                    </td>
                    <td className="tabular px-5 py-3 text-sucesso">
                      {funcionario.vendas > 0 ? `+ ${moeda(comissao)}` : "—"}
                    </td>
                    <td className="tabular px-5 py-3 font-semibold text-txt-primary">
                      {moeda(totalLinha)}
                    </td>
                    <td className="px-5 py-3">
                      <Badge tom="informativo">Agendado</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-baseline justify-end gap-5 px-5 py-3.5">
            <span className="text-[12px] text-txt-muted">Total da folha</span>
            <span className="tabular font-display text-[20px] font-bold text-txt-primary">
              {moeda(Math.round(total))}
            </span>
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          <Card
            className="p-5 motion-safe:animate-rise"
            style={{ animationDelay: "50ms" }}
          >
            <CardTitulo className="text-[16px]">Regra de comissão</CardTitulo>
            <CardDescricao className="mt-1 mb-3 leading-relaxed">
              Percentual sobre as vendas atribuídas de cada vendedor. A folha recalcula na
              hora.
            </CardDescricao>

            <div
              className="flex gap-1.5"
              role="group"
              aria-label="Percentual de comissão sobre as vendas"
            >
              {PERCENTUAIS.map((opcao) => (
                <Chip
                  key={opcao}
                  ativo={percentual === opcao}
                  onClick={() => onTrocarPercentual(opcao)}
                >
                  {opcao}%
                </Chip>
              ))}
            </div>
          </Card>

          <Card
            className="p-5 motion-safe:animate-rise"
            style={{ animationDelay: "100ms" }}
          >
            <CardTitulo className="mb-3 text-[16px]">Metas do mês</CardTitulo>

            {metas.length === 0 ? (
              <p className="text-[12.5px] text-txt-muted">
                Ninguém com meta de vendas nesta loja.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {metas.map((meta) => (
                  <li key={meta.nome} className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="flex size-[30px] shrink-0 items-center justify-center rounded-pill text-[11px] font-semibold"
                      style={{
                        background: `color-mix(in srgb, ${meta.cor} 15%, transparent)`,
                        color: meta.cor,
                      }}
                    >
                      {meta.iniciais}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex justify-between text-[12px]">
                        <span className="font-semibold text-txt-primary">{meta.nome}</span>
                        <span className="tabular text-txt-muted">{meta.rotulo}</span>
                      </div>
                      <div
                        className="h-[5px] overflow-hidden rounded-pill bg-borda"
                        role="progressbar"
                        aria-valuenow={meta.percentual}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Meta de ${meta.nome}`}
                      >
                        <div
                          className="h-full rounded-pill"
                          style={{
                            width: `${meta.percentual}%`,
                            background: "var(--gradiente-marca)",
                          }}
                        />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
