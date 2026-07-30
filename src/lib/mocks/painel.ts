/**
 * Dados do Painel — COERENTES entre telas (docs/regras-negocio.md).
 *
 * Invariantes que nao podem quebrar:
 *   - a soma de SERIE_LEADS = 342 = KPI "Leads gerados" = leads de Anuncios
 *   - CPL de Anuncios: 12.450 / 342 = R$ 36,40
 *   - Faturamento 86.320 = soma das lojas (24.900 + 61.420) = Entradas do Financeiro
 *   - 3 criativos aguardando = badge da sidebar = 1a pendencia daqui
 */
import type { Papel } from "@/lib/auth/permissoes";
import { CRIATIVOS_AGUARDANDO } from "@/lib/mocks/contas";
// So o TIPO (apagado em runtime): importar o valor CANAIS criaria ciclo, porque
// vendas.ts importa FATURAMENTO_MES daqui.
import type { Canal } from "@/lib/mocks/vendas";

/** Leads por dia nos ultimos 30 dias. A soma E 342 — nao alterar isoladamente. */
export const SERIE_LEADS: readonly number[] = [
  7, 8, 7, 9, 8, 11, 9, 12, 10, 11, 9, 13, 11, 10, 12, 14, 12, 11, 13, 12, 10, 14, 13, 11, 15, 14,
  13, 17, 14, 12,
];

export const TOTAL_LEADS = SERIE_LEADS.reduce((a, b) => a + b, 0); // 342

export const INVESTIMENTO_MES = 12_450;
export const FATURAMENTO_MES = 86_320;

/**
 * Tempo medio de 1a resposta do time — FONTE UNICA. Aparece em DUAS telas:
 * o 4o KPI do Painel do Gestor e o KPI "TEMPO MÉDIO DE 1ª RESPOSTA" da Equipe
 * (src/lib/mocks/equipe.ts importa daqui). Numero repetido nunca se redigita.
 */
export const PRIMEIRA_RESPOSTA_DO_TIME = "4min 12s";
export const PRIMEIRA_RESPOSTA_DO_TIME_DELTA = "−18% ▲ melhor";

/** Entregas do mes — alimenta o anel de progresso. */
export const ENTREGAS = { concluidas: 8, total: 12, emProducao: 4 } as const;

/** Números REAIS do Painel (agregados do DB) — o resto segue ilustrativo. */
export interface ResumoPainel {
  conversasAbertas: number;
  conversasSemAtendente: number;
  criativosAguardando: number;
}

export interface Kpi {
  label: string;
  valor: string;
  delta: string;
  /** Verde quando true. Independe do SINAL: cair pode ser bom. */
  bom: boolean;
  /** Numero-heroi com gradiente de faturamento. No maximo um por tela. */
  heroi?: boolean;
  /** Tendencia para o sparkline do card (so a FORMA; o numero-chave e `valor`). */
  serie?: readonly number[];
}

/**
 * Faturamento mes a mes (fev–jul) — bate com HISTORICO_ENTRADAS do Financeiro e
 * fecha em julho no FATURAMENTO_MES (86.320). Julho e o mes atual, destacado.
 */
export const FATURAMENTO_6M: readonly { mes: string; valor: number }[] = [
  { mes: "fev", valor: 62_000 },
  { mes: "mar", valor: 68_000 },
  { mes: "abr", valor: 71_000 },
  { mes: "mai", valor: 74_000 },
  { mes: "jun", valor: 79_000 },
  { mes: "jul", valor: FATURAMENTO_MES },
];

/**
 * Os 4 KPIs do topo. O Gestor NAO ve Faturamento: o 4o card vira
 * "1a resposta do time" (docs/rbac.md).
 */
export function kpisDoPainel(papel: Papel, resumo?: ResumoPainel): readonly Kpi[] {
  const quarto: Kpi =
    papel === "gestor"
      ? {
          label: "1ª RESPOSTA DO TIME",
          valor: PRIMEIRA_RESPOSTA_DO_TIME,
          delta: PRIMEIRA_RESPOSTA_DO_TIME_DELTA,
          bom: true,
          serie: [6.2, 5.8, 5.5, 5.1, 4.9, 4.4, 4.2],
        }
      : {
          label: "FATURAMENTO DO MÊS",
          valor: "R$ 86.320",
          delta: "+9% ▲",
          bom: true,
          heroi: true,
          serie: FATURAMENTO_6M.map((m) => m.valor),
        };

  return [
    {
      label: "INVESTIMENTO NO MÊS",
      valor: "R$ 12.450",
      delta: "+18% ▲",
      bom: true,
      serie: [8.1, 8.6, 9.4, 9.0, 10.2, 11.1, 10.8, 12.45],
    },
    // Sparkline usa a serie REAL de leads do grafico (soma 342).
    { label: "LEADS GERADOS", valor: String(TOTAL_LEADS), delta: "+12% ▲", bom: true, serie: SERIE_LEADS },
    // Valor REAL do DB (resumoPainel); cair e BOM (menos conversa parada) → verde.
    { label: "CONVERSAS EM ABERTO", valor: String(resumo?.conversasAbertas ?? 23), delta: "−4% ▼", bom: true, serie: [29, 27, 28, 25, 26, 24, 23] },
    quarto,
  ];
}

/**
 * Dispersao das vendas do mes por canal (padrao "Statistic spending" do Figma):
 * cada ponto e uma venda — dia do mes x valor — colorida pelo marketplace.
 * Determinística (sem random) para o mock ser estável. E ILUSTRATIVA de correlacao
 * (valor sobe ao longo do mes, coerente com o faturamento em alta), nao um KPI somavel.
 */
export interface PontoVenda {
  dia: number;
  valor: number;
  canal: Canal;
}

/** Mesmos 4 canais de vendas.ts, listados aqui para evitar o import circular. */
const CANAIS_DISPERSAO: readonly Canal[] = [
  "Nuvem Shop",
  "Mercado Livre",
  "Shopee",
  "TikTok Shop",
];

export const DISPERSAO_VENDAS: readonly PontoVenda[] = CANAIS_DISPERSAO.flatMap((canal, ci) =>
  Array.from({ length: 12 }, (_, k) => {
    const dia = 2 + ((ci * 7 + k * 29) % 28); // espalha pelo mes, deterministico
    const base = 180 + ci * 60; // cada canal num patamar de ticket diferente
    const tendencia = dia * 11; // vendas maiores no fim do mes
    const oscila = Math.round(Math.sin((ci + 1) * (k + 1)) * 140);
    return { dia, valor: base + tendencia + oscila, canal };
  }),
);

export type TomPendencia = "atencao" | "primario" | "informativo";

export interface Pendencia {
  texto: string;
  tom: TomPendencia;
  /** Clicar leva ao modulo (design_handoff: "Pendencias clicaveis navegam"). */
  href: string;
}

export const PENDENCIAS: readonly Pendencia[] = [
  {
    texto: `${CRIATIVOS_AGUARDANDO} criativos aguardando sua aprovação`,
    tom: "atencao",
    href: "/criativos",
  },
  {
    texto: "Tarefa: enviar fotos da coleção nova · vence amanhã",
    tom: "primario",
    href: "/processos",
  },
  { texto: "2 conversas sem atendente no WhatsApp", tom: "informativo", href: "/conversas" },
];

/**
 * Pendências com números REAIS do DB (criativos aguardando + conversas sem
 * atendente). A tarefa do meio segue ilustrativa (não é contada). Zeradas somem.
 */
export function pendenciasDoPainel(resumo?: ResumoPainel): readonly Pendencia[] {
  if (!resumo) return PENDENCIAS;
  const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : p}`;
  const lista: Pendencia[] = [];
  if (resumo.criativosAguardando > 0) {
    lista.push({
      texto: `${plural(resumo.criativosAguardando, "criativo aguardando", "criativos aguardando")} sua aprovação`,
      tom: "atencao",
      href: "/criativos",
    });
  }
  lista.push({
    texto: "Tarefa: enviar fotos da coleção nova · vence amanhã",
    tom: "primario",
    href: "/processos",
  });
  if (resumo.conversasSemAtendente > 0) {
    lista.push({
      texto: `${plural(resumo.conversasSemAtendente, "conversa sem atendente", "conversas sem atendente")} no WhatsApp`,
      tom: "informativo",
      href: "/conversas",
    });
  }
  return lista;
}

export interface ItemAtividade {
  texto: string;
  quando: string;
  tom: "sucesso" | "primario" | "informativo";
}

export const ATIVIDADE_RECENTE: readonly ItemAtividade[] = [
  {
    texto: "Criativo 'Imagem · Kit Presente' aprovado por você",
    quando: "hoje, 09:14",
    tom: "sucesso",
  },
  {
    texto: "Campanha 'Remarketing Julho' publicada no Meta Ads",
    quando: "ontem, 18:40",
    tom: "primario",
  },
  { texto: "Relatório de junho disponível para download", quando: "02/07", tom: "informativo" },
];

/** Painel pessoal do Vendedor (docs/rbac.md: so os proprios numeros). */
export const KPIS_VENDEDOR: readonly Kpi[] = [
  { label: "MINHAS CONVERSAS HOJE", valor: "14", delta: "+3 vs. ontem", bom: true },
  { label: "TEMPO DE 1ª RESPOSTA", valor: "3 min", delta: "−40s ▲ melhor", bom: true },
  { label: "CONVERSÕES NA SEMANA", valor: "5", delta: "+2 ▲", bom: true },
  { label: "VENDAS ATRIBUÍDAS", valor: "R$ 4.120", delta: "+12% ▲", bom: true },
];

export interface CompromissoHoje {
  hora: string;
  texto: string;
  tom: "informativo" | "primario";
}

export const AGENDA_HOJE: readonly CompromissoHoje[] = [
  { hora: "10:00", texto: "Ligação · Roberto Silva (proposta atacado)", tom: "informativo" },
  { hora: "15:30", texto: "Follow-up · Juliana Rocha", tom: "informativo" },
  { hora: "17:00", texto: "Reunião de equipe · resultados da semana", tom: "primario" },
];

/** Trilha em andamento na Academy (card do Painel do Vendedor). */
export const TRILHA_EM_ANDAMENTO = {
  titulo: "Atendimento via WhatsApp",
  progresso: 60,
  resumo: "6 aulas · 45min · 60% concluído",
} as const;

/** Saudacao pelo horario. Resolvida no SERVIDOR e passada por prop (sem mismatch). */
export function saudacao(agora: Date): string {
  const h = agora.getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

export function dataPorExtenso(agora: Date): string {
  const s = agora.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
