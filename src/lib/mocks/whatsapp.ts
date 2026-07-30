/**
 * Conexao do WhatsApp — DOIS provedores (decisao de produto):
 *
 *   oficial — WhatsApp Cloud API (Meta). Numero verificado, templates aprovados,
 *             conecta por OAuth do Meta Business. Mais rigido, oficial.
 *   uazapi  — API nao-oficial (uazapi.com). Instancia propria em
 *             `https://<instancia>.uazapi.com`, autentica por TOKEN da instancia
 *             e pareia o aparelho por QR. Mais flexivel; entrega por webhook.
 *
 * Tudo aqui e MOCK, mas com a MESMA assinatura da integracao real (baseada num
 * projeto Uazapi em producao): quando o backend chegar, so troca a implementacao
 * — a UI de Configuracoes › Integracoes nao muda (docs/regras-negocio.md, sec. 10).
 *
 * Env reais (ver .env.example): UAZAPI_BASE_URL, UAZAPI_TOKEN, UAZAPI_WEBHOOK_SECRET
 * e, no oficial, META_WHATSAPP_TOKEN + META_PHONE_NUMBER_ID.
 */

export type ProvedorWhatsApp = "oficial" | "uazapi";

export interface OpcaoProvedor {
  chave: ProvedorWhatsApp;
  nome: string;
  descricao: string;
  /** Rotulo curto do tipo de conexao. */
  selo: string;
}

export const PROVEDORES_WHATSAPP: readonly OpcaoProvedor[] = [
  {
    chave: "oficial",
    nome: "API Oficial (Meta)",
    descricao:
      "WhatsApp Cloud API. Número verificado e mensagens por templates aprovados. Autoriza pelo Meta Business.",
    selo: "Oficial",
  },
  {
    chave: "uazapi",
    nome: "API Uazapi",
    descricao:
      "Instância própria na Uazapi. Pareia o aparelho por QR, sem verificação do Meta. Mais flexível para atendimento.",
    selo: "Não oficial",
  },
];

/** Credenciais da instancia Uazapi (do painel da Uazapi). */
export interface InstanciaUazapi {
  /** Ex.: https://liaautomacoes.uazapi.com */
  baseUrl: string;
  /** Token da instancia. */
  token: string;
}

export interface ResultadoInstancia {
  ok: boolean;
  /** Mensagem pt-BR pronta para a tela. */
  mensagem: string;
}

export interface SessaoQrWhatsApp {
  /** Conteudo do QR (no real, o code gerado pela instancia Uazapi). */
  payload: string;
  expiraEm: number;
}

/**
 * URL do webhook que a instancia Uazapi deve chamar a cada mensagem. No real,
 * aponta para a rota do backend com o secret (ex.: /api/webhook/uazapi?secret=…).
 */
export function webhookUazapi(dominio: string): string {
  return `${dominio.replace(/\/$/, "")}/api/webhook/uazapi?secret=•••`;
}

/**
 * Contrato da conexao do WhatsApp. As assinaturas espelham a integracao real:
 *   oficial -> autorizarOficial (OAuth Meta)
 *   uazapi  -> validarInstancia + gerarQr + aguardarPareamento + configurarWebhook
 */
export interface ServicoConexaoWhatsApp {
  /** OAuth do Meta Business; volta com o phone_number_id conectado. */
  autorizarOficial(): Promise<void>;
  /** Confere baseUrl + token da instancia antes de parear. */
  validarInstancia(inst: InstanciaUazapi): Promise<ResultadoInstancia>;
  /** Gera o QR de pareamento do aparelho na instancia Uazapi. */
  gerarQr(inst: InstanciaUazapi): Promise<SessaoQrWhatsApp>;
  /** Resolve quando o celular le o QR (no real, evento `connection` do webhook). */
  aguardarPareamento(inst: InstanciaUazapi): Promise<void>;
  /** Registra o webhook de mensagens na instancia (eventos `messages`+`connection`). */
  configurarWebhook(inst: InstanciaUazapi, url: string): Promise<void>;
}

export const conexaoWhatsAppMock: ServicoConexaoWhatsApp = {
  autorizarOficial: () => new Promise((r) => setTimeout(r, 900)),
  validarInstancia: (inst) =>
    new Promise<ResultadoInstancia>((resolver) => {
      setTimeout(() => {
        const urlOk = /^https?:\/\/.+\.uazapi\.com/i.test(inst.baseUrl.trim());
        const tokenOk = inst.token.trim().length >= 10;
        resolver(
          urlOk && tokenOk
            ? { ok: true, mensagem: "Instância encontrada · pronta para parear o aparelho." }
            : {
                ok: false,
                mensagem: !urlOk
                  ? "A URL deve ser a da sua instância (ex.: https://sua-inst.uazapi.com)."
                  : "O token da instância parece incompleto. Copie do painel da Uazapi.",
              },
        );
      }, 500);
    }),
  gerarQr: (inst) =>
    new Promise<SessaoQrWhatsApp>((r) =>
      setTimeout(() => r({ payload: `uazapi:${inst.baseUrl}:${inst.token.length}`, expiraEm: 40 }), 400),
    ),
  aguardarPareamento: () => new Promise((r) => setTimeout(r, 2600)),
  configurarWebhook: () => new Promise((r) => setTimeout(r, 400)),
};
