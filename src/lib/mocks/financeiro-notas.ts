/**
 * Financeiro · Notas fiscais (emissao via Bling).
 *
 * O Bling e integracao externa: no MVP existe so o SERVICE MOCKADO abaixo, com a
 * MESMA assinatura da implementacao real (CLAUDE.md / docs/regras-negocio.md
 * secao 10) — trocar o mock pela integracao nao muda uma linha da UI.
 */

export type CanalVenda = "Nuvem Shop" | "Mercado Livre" | "Shopee" | "TikTok Shop";

/** Cor do canal (design_handoff, tela 7): azul / ambar / vermelho / ciano. */
export const TOM_CANAL: Record<
  CanalVenda,
  "primario" | "atencao" | "erro" | "informativo"
> = {
  "Nuvem Shop": "primario",
  "Mercado Livre": "atencao",
  Shopee: "erro",
  "TikTok Shop": "informativo",
};

export type StatusNota = "Emitida" | "Aguardando" | "Cancelada";

export const TOM_STATUS_NOTA: Record<StatusNota, "sucesso" | "atencao" | "erro"> = {
  Emitida: "sucesso",
  Aguardando: "atencao",
  Cancelada: "erro",
};

export interface NotaFiscal {
  numero: string;
  pedido: string;
  cliente: string;
  canal: CanalVenda;
  valor: number;
  status: StatusNota;
}

export const NOTAS_FISCAIS: readonly NotaFiscal[] = [
  {
    numero: "NF 2.184",
    pedido: "#4321",
    cliente: "Camila Ribeiro",
    canal: "Mercado Livre",
    valor: 219.8,
    status: "Aguardando",
  },
  {
    numero: "NF 2.183",
    pedido: "#4320",
    cliente: "Tatiane Souza",
    canal: "Nuvem Shop",
    valor: 189.9,
    status: "Aguardando",
  },
  {
    numero: "NF 2.182",
    pedido: "#4319",
    cliente: "Bruna Ferraz",
    canal: "TikTok Shop",
    valor: 96.5,
    status: "Emitida",
  },
  {
    numero: "NF 2.181",
    pedido: "#4318",
    cliente: "Renata Dias",
    canal: "Shopee",
    valor: 74.9,
    status: "Emitida",
  },
  {
    numero: "NF 2.180",
    pedido: "#4316",
    cliente: "Aline Castro",
    canal: "Mercado Livre",
    valor: 129,
    status: "Cancelada",
  },
];

/** Contadores do mes (a lista mostra so as 5 ultimas). */
export const NOTAS_EMITIDAS_NO_MES = 132;
export const NOTAS_CANCELADAS_NO_MES = 1;

export function notasAguardando(notas: readonly NotaFiscal[]): readonly NotaFiscal[] {
  return notas.filter((n) => n.status === "Aguardando");
}

/** Marca como emitidas as notas cujo numero foi aceito pelo Bling. */
export function marcarEmitidas(
  notas: readonly NotaFiscal[],
  numeros: readonly string[],
): readonly NotaFiscal[] {
  return notas.map((n) =>
    numeros.includes(n.numero) ? { ...n, status: "Emitida" as const } : n,
  );
}

/**
 * Contrato da emissao de NF-e. A integracao real com o Bling implementa esta
 * MESMA assinatura — a emissao vira job de fila (BullMQ) sem tocar na UI.
 */
export interface ServicoNotaFiscal {
  emitir(numeros: readonly string[]): Promise<void>;
}

/** Mock: resolve depois de um respiro, para a UI exercitar o estado "emitindo". */
export const blingMock: ServicoNotaFiscal = {
  emitir: () =>
    new Promise<void>((resolver) => {
      setTimeout(resolver, 650);
    }),
};
