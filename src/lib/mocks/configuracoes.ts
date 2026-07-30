/**
 * Configuracoes — dados de exemplo tipados (docs/regras-negocio.md).
 *
 * Alimenta 3 abas: Usuarios & Permissoes · Integracoes · White-label.
 * (A aba Aparencia le o tema do DB — contas_tema, nao deste mock.)
 *
 * Fontes da verdade que NAO sao reescritas aqui:
 *   - matriz de permissoes -> src/lib/auth/permissoes.ts (MATRIZ)
 *   - presets de nicho     -> src/lib/nichos/presets.ts (NICHOS)
 *   - exemplo de card      -> src/lib/mocks/funil.ts (DETALHES_POR_NICHO)
 * O editor de papel LE a matriz real: o preset "Gestor" aqui e exatamente o que
 * o Gestor pode no sistema — nunca uma matriz paralela inventada.
 *
 * Cores sempre como TOKEN (`var(--...)`), nunca hex — regra do design system.
 */
import { MATRIZ, type Acao, type Modulo, type Papel } from "@/lib/auth/permissoes";

/* ------------------------------------------------------------------ *
 * 1. Usuarios
 * ------------------------------------------------------------------ */

/** Como o papel aparece na tabela. "Personalizado" = matriz ajustada a mao. */
export type PapelLabel = "Dono" | "Gestor" | "Vendedor" | "Personalizado";

export type StatusUsuario = "Ativo" | "Convite pendente" | "Suspenso";

export const PAPEIS_CONVIDAVEIS: readonly PapelLabel[] = ["Gestor", "Vendedor", "Personalizado"];

/** Papel do sistema por tras do rotulo. "Personalizado" parte do Vendedor. */
export const PAPEL_DO_LABEL: Record<PapelLabel, Papel> = {
  Dono: "dono",
  Gestor: "gestor",
  Vendedor: "vendedor",
  Personalizado: "vendedor",
};

/** Tom do Badge por papel e por status (design-system.md). */
export const TOM_PAPEL: Record<PapelLabel, "primario" | "informativo" | "neutro" | "atencao"> = {
  Dono: "primario",
  Gestor: "informativo",
  Vendedor: "neutro",
  Personalizado: "atencao",
};

export const TOM_STATUS_USUARIO: Record<StatusUsuario, "sucesso" | "atencao" | "erro"> = {
  Ativo: "sucesso",
  "Convite pendente": "atencao",
  Suspenso: "erro",
};

/**
 * `type` (e nao `interface`) de proposito: a <Tabela> generica exige
 * `T extends Record<string, unknown>`, e so um type alias ganha a index
 * signature implicita que satisfaz essa restricao.
 */
export type UsuarioConta = {
  id: string;
  nome: string;
  iniciais: string;
  /** Cor do avatar translucido. Sempre um token da marca. */
  cor: string;
  email: string;
  papel: PapelLabel;
  status: StatusUsuario;
  /** Ja formatado ("agora", "há 5 min", "ontem", "—"). */
  ultimoAcesso: string;
  /**
   * Matriz ajustada a mao no editor de papel. Ausente = o usuario segue o
   * papel-base. Guardar aqui e o que faz o editor ter ida E VOLTA: ao reabrir,
   * o Dono ve o que salvou, e nao o preset de novo.
   */
  permissoes?: MatrizEditor;
};

/**
 * Os 5 usuarios da conta de exemplo (Merlos Store), iguais ao prototipo.
 * SEED-MIRROR: em runtime o roster vem do DB (`contas_usuarios`, via
 * `listarUsuarios`); esta lista e o que `scripts/seed-configuracoes.mjs` espelha.
 * NAO religar a tela a ela.
 */
export const USUARIOS_DA_CONTA: readonly UsuarioConta[] = [
  { id: "u1", nome: "João Melo", iniciais: "JM", cor: "var(--primario)", email: "joao@merlos.com.br", papel: "Dono", status: "Ativo", ultimoAcesso: "agora" },
  { id: "u2", nome: "Paula Merlos", iniciais: "PM", cor: "var(--atencao)", email: "paula@merlos.com.br", papel: "Gestor", status: "Convite pendente", ultimoAcesso: "—" },
  { id: "u3", nome: "Maria Santos", iniciais: "MS", cor: "var(--ciano)", email: "maria@merlos.com.br", papel: "Vendedor", status: "Ativo", ultimoAcesso: "há 5 min" },
  { id: "u4", nome: "João Pereira", iniciais: "JP", cor: "var(--sucesso)", email: "jpereira@merlos.com.br", papel: "Vendedor", status: "Ativo", ultimoAcesso: "ontem" },
  { id: "u5", nome: "Ana Lima", iniciais: "AL", cor: "var(--erro)", email: "ana@merlos.com.br", papel: "Vendedor", status: "Ativo", ultimoAcesso: "há 2h" },
];

/** O Dono nao pode ser excluido (a conta ficaria sem quem aprova criativos). */
export function podeExcluir(usuario: UsuarioConta): boolean {
  return usuario.papel !== "Dono";
}

/** Para quem os registros do excluido vao: os outros usuarios ATIVOS. */
export function destinosDeTransferencia(
  usuarios: readonly UsuarioConta[],
  excluidoId: string,
): readonly UsuarioConta[] {
  return usuarios.filter((u) => u.id !== excluidoId && u.status === "Ativo");
}

/** Nome que o Dono digita para liberar a exclusao (1o nome, igual ao prototipo). */
export function primeiroNome(nome: string): string {
  return nome.trim().split(" ")[0] ?? nome;
}

/** Convite: sem cadastro publico — entra-se por convite (regras-negocio secao 1). */
export interface NovoConvite {
  nome: string;
  /** E-mail OU WhatsApp. */
  contato: string;
  papel: PapelLabel;
}

export function criarUsuarioConvidado(convite: NovoConvite): UsuarioConta {
  const iniciais = convite.nome
    .trim()
    .split(/\s+/)
    .map((parte) => parte[0] ?? "")
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return {
    id: `u-${Date.now()}`,
    nome: convite.nome.trim(),
    iniciais: iniciais || "?",
    cor: "var(--ciano)",
    email: convite.contato.trim() || "—",
    papel: convite.papel,
    status: "Convite pendente",
    ultimoAcesso: "—",
  };
}

/* ------------------------------------------------------------------ *
 * 2. Editor de papel — reflete a MATRIZ REAL (src/lib/auth/permissoes.ts)
 * ------------------------------------------------------------------ */

/**
 * Os 8 modulos que o editor controla (design_handoff/README.md, tela 13).
 * Sao `Modulo` de verdade: o TypeScript barra qualquer nome inventado.
 * Painel, Funil, Cobrancas, Financeiro e Configuracoes ficam fora do ajuste
 * fino por usuario — seguem o papel-base, como no prototipo.
 */
export const MODULOS_EDITAVEIS = [
  "conversas", "anuncios", "vendas", "equipe",
  "agenda", "criativos", "processos", "academy",
] as const satisfies readonly Modulo[];

export const ACOES_EDITAVEIS = ["ver", "criar", "editar", "excluir"] as const satisfies readonly Acao[];

export type ModuloEditavel = (typeof MODULOS_EDITAVEIS)[number];
export type AcaoEditavel = (typeof ACOES_EDITAVEIS)[number];

/** Como cada modulo/acao aparece na tela (UI 100% pt-BR, sem jargao). */
export const ROTULO_MODULO: Record<ModuloEditavel, string> = {
  conversas: "Conversas",
  anuncios: "Anúncios",
  vendas: "Vendas",
  equipe: "Equipe",
  agenda: "Agenda",
  criativos: "Criativos",
  processos: "Processos",
  academy: "Academy",
};

export const ROTULO_ACAO: Record<AcaoEditavel, string> = {
  ver: "Ver",
  criar: "Criar",
  editar: "Editar",
  excluir: "Excluir",
};

export type MatrizEditor = Record<ModuloEditavel, Record<AcaoEditavel, boolean>>;

/**
 * Preset de papel = recorte da MATRIZ real. Nao existe segunda fonte da verdade:
 * clicar "Preset: Gestor" mostra exatamente o que o Gestor pode no sistema.
 */
export function matrizDoPapel(papel: Papel): MatrizEditor {
  const doPapel = MATRIZ[papel];

  return MODULOS_EDITAVEIS.reduce((matriz, modulo) => {
    const permitidas = doPapel[modulo] ?? [];
    matriz[modulo] = ACOES_EDITAVEIS.reduce(
      (linha, acao) => {
        linha[acao] = permitidas.includes(acao);
        return linha;
      },
      {} as Record<AcaoEditavel, boolean>,
    );
    return matriz;
  }, {} as MatrizEditor);
}

/** Presets oferecidos no topo do editor. */
export const PRESETS_DE_PAPEL: readonly { label: PapelLabel; papel: Papel }[] = [
  { label: "Dono", papel: "dono" },
  { label: "Gestor", papel: "gestor" },
  { label: "Vendedor", papel: "vendedor" },
];

function mesmaMatriz(a: MatrizEditor, b: MatrizEditor): boolean {
  return MODULOS_EDITAVEIS.every((modulo) =>
    ACOES_EDITAVEIS.every((acao) => a[modulo][acao] === b[modulo][acao]),
  );
}

/**
 * Que papel a tabela mostra depois de o Dono salvar o editor: se a matriz ainda
 * bate com um preset, o usuario continua sendo Gestor/Vendedor; se foi ajustada
 * a mao, vira "Personalizado" — o Badge nunca mente sobre o acesso da pessoa.
 */
export function rotuloDaMatriz(matriz: MatrizEditor): PapelLabel {
  const preset = PRESETS_DE_PAPEL.find((item) => mesmaMatriz(matrizDoPapel(item.papel), matriz));
  return preset?.label ?? "Personalizado";
}

/**
 * Papel resultante ao SALVAR o editor de permissoes (regra autoritativa, usada
 * pela server action). SEGURANCA: o Dono continua Dono; um NAO-Dono NUNCA vira
 * "Dono" por edicao — uma matriz igual a do Dono vira "Personalizado". Sem isso,
 * "Preset: Dono" + Salvar criaria um 2o Dono indeletavel/irreversivel.
 */
export function papelAposEditar(papelAtual: PapelLabel, matriz: MatrizEditor): PapelLabel {
  if (papelAtual === "Dono") return "Dono";
  const rotulo = rotuloDaMatriz(matriz);
  return rotulo === "Dono" ? "Personalizado" : rotulo;
}

/* ------------------------------------------------------------------ *
 * 3. Log de auditoria (docs/regras-negocio.md secao 9)
 * ------------------------------------------------------------------ */

export interface RegistroAuditoria {
  id: string;
  /** Texto antes do nome. Ex.: "João convidou". */
  prefixo: string;
  /** Nome do usuario afetado — vai em negrito. */
  alvo: string;
  /** Texto depois do nome. Ex.: "como Gestor". */
  sufixo: string;
  quando: string;
}

/** SEED-MIRROR: em runtime a auditoria vem do DB (`contas_auditoria`, via
 *  `listarAuditoria`); esta lista e o que o seed espelha. */
export const AUDITORIA_INICIAL: readonly RegistroAuditoria[] = [
  { id: "a1", prefixo: "João convidou", alvo: "Paula Merlos", sufixo: "como Gestor", quando: "hoje, 08:12" },
  { id: "a2", prefixo: "Papel de", alvo: "Ana Lima", sufixo: "alterado para Vendedor por João", quando: "10/07" },
  { id: "a3", prefixo: "Convite reenviado para", alvo: "Paula Merlos", sufixo: "", quando: "11/07" },
];

function registro(prefixo: string, alvo: string, sufixo: string): RegistroAuditoria {
  return { id: `a-${Date.now()}`, prefixo, alvo, sufixo, quando: "agora" };
}

export function auditarConvite(autor: string, alvo: string, papel: PapelLabel): RegistroAuditoria {
  return registro(`${autor} convidou`, alvo, `como ${papel}`);
}

export function auditarPermissoes(autor: string, alvo: string): RegistroAuditoria {
  return registro("Permissões de", alvo, `alteradas por ${autor}`);
}

export function auditarExclusao(autor: string, alvo: string, destino: string): RegistroAuditoria {
  return registro(`${autor} excluiu`, alvo, `· registros transferidos para ${destino}`);
}

/* ------------------------------------------------------------------ *
 * 4. Integracoes (mockadas — MESMA assinatura da integracao real)
 * ------------------------------------------------------------------ */

export type StatusIntegracao = "conectado" | "erro" | "desconectado";

/**
 * Como cada plataforma conecta — determina o fluxo do modal:
 *   qr        — parear lendo um QR (WhatsApp Business)
 *   oauth     — autorizar na plataforma (Meta, Google, marketplaces)
 *   chave-api — colar uma chave e testar (Bling e afins)
 */
export type MetodoAutenticacao = "qr" | "oauth" | "chave-api";

export interface Integracao {
  id: string;
  nome: string;
  descricao: string;
  /** Monograma do logo (sem asset externo no MVP). */
  sigla: string;
  cor: string;
  /** Ha quanto tempo sincronizou. Vazio quando nunca conectou. */
  sincronizacao: string;
  status: StatusIntegracao;
  autenticacao: MetodoAutenticacao;
}

export const INTEGRACOES: readonly Integracao[] = [
  { id: "whatsapp", nome: "WhatsApp Business", descricao: "Atendimento e lembretes automáticos", sigla: "WA", cor: "var(--sucesso)", sincronizacao: "há 2 min", status: "conectado", autenticacao: "qr" },
  { id: "meta", nome: "Meta Ads", descricao: "Campanhas de Facebook e Instagram", sigla: "M", cor: "var(--primario)", sincronizacao: "há 1h", status: "conectado", autenticacao: "oauth" },
  { id: "google-ads", nome: "Google Ads", descricao: "Campanhas na rede Google", sigla: "G", cor: "var(--ciano)", sincronizacao: "", status: "desconectado", autenticacao: "oauth" },
  { id: "tiktok", nome: "TikTok Shop", descricao: "Vendas e catálogo no TikTok", sigla: "TT", cor: "var(--text-primary)", sincronizacao: "há 20 min", status: "conectado", autenticacao: "oauth" },
  { id: "nuvem-shop", nome: "Nuvem Shop", descricao: "Sua loja virtual", sigla: "NS", cor: "var(--ciano)", sincronizacao: "há 5 min", status: "conectado", autenticacao: "oauth" },
  { id: "bling", nome: "Bling (ERP)", descricao: "Estoque, NF-e e financeiro", sigla: "B", cor: "var(--atencao)", sincronizacao: "", status: "erro", autenticacao: "chave-api" },
  { id: "mercado-livre", nome: "Mercado Livre", descricao: "Pedidos e anúncios do ML", sigla: "ML", cor: "var(--atencao)", sincronizacao: "há 12 min", status: "conectado", autenticacao: "oauth" },
  { id: "shopee", nome: "Shopee", descricao: "Pedidos e catálogo Shopee", sigla: "SH", cor: "var(--erro)", sincronizacao: "há 30 min", status: "conectado", autenticacao: "oauth" },
  { id: "google-agenda", nome: "Google Agenda", descricao: "Sincronia de compromissos", sigla: "GA", cor: "var(--sucesso)", sincronizacao: "", status: "desconectado", autenticacao: "oauth" },
];

/** Frase de status do card (cinza / verde / vermelho). */
export function rotuloStatus(integracao: Integracao): string {
  if (integracao.status === "conectado") {
    return `Conectado ✓ · sincronizou ${integracao.sincronizacao}`;
  }
  return integracao.status === "erro" ? "Erro na conexão" : "Não conectado";
}

/** Botao com VERBO de acao, conforme o estado da integracao. */
export function rotuloBotao(status: StatusIntegracao): string {
  if (status === "conectado") return "Gerenciar";
  return status === "erro" ? "Reconectar" : "Conectar";
}

export interface ResultadoTeste {
  ok: boolean;
  /** Mensagem em pt-BR, pronta para a tela. */
  mensagem: string;
}

/** Sessao de pareamento por QR (WhatsApp): o payload que vira o QR na tela. */
export interface SessaoQr {
  /** Conteudo do QR (no real, o code do WhatsApp Cloud/Web). */
  payload: string;
  /** Segundos ate o QR expirar e precisar ser regenerado. */
  expiraEm: number;
}

/**
 * Contrato das integracoes externas. A implementacao real (WhatsApp API, Meta
 * Ads, Bling, marketplaces) cumpre esta MESMA assinatura — a UI nao muda
 * (docs/regras-negocio.md secao 10). Um metodo por forma de conectar:
 *   chave-api -> testarConexao + conectar
 *   oauth     -> autorizar (abre o consentimento e volta conectado)
 *   qr        -> gerarQr (mostra o codigo) + aguardarPareamento (resolve ao ler)
 */
export interface ServicoIntegracoes {
  testarConexao(id: string, chave: string): Promise<ResultadoTeste>;
  conectar(id: string, chave: string): Promise<void>;
  /** OAuth: no real, redireciona para o consentimento e volta com o token. */
  autorizar(id: string): Promise<void>;
  /** QR: gera o codigo de pareamento. */
  gerarQr(id: string): Promise<SessaoQr>;
  /** QR: resolve quando o aparelho le o codigo (no real, um webhook/poll). */
  aguardarPareamento(id: string): Promise<void>;
}

export const integracoesMock: ServicoIntegracoes = {
  testarConexao: (_id, chave) =>
    new Promise<ResultadoTeste>((resolver) => {
      setTimeout(
        () =>
          resolver(
            chave.trim().length >= 8
              ? { ok: true, mensagem: "Conexão OK · 148 produtos encontrados" }
              : { ok: false, mensagem: "A chave parece incompleta. Copie e cole de novo." },
          ),
        500,
      );
    }),
  conectar: () => new Promise<void>((r) => setTimeout(r, 450)),
  autorizar: () => new Promise<void>((r) => setTimeout(r, 900)),
  gerarQr: (id) =>
    new Promise<SessaoQr>((r) =>
      setTimeout(() => r({ payload: `orbital:pair:${id}:${id.length * 7}`, expiraEm: 40 }), 400),
    ),
  aguardarPareamento: () => new Promise<void>((r) => setTimeout(r, 2600)),
};

/* ------------------------------------------------------------------ *
 * 5. White-label — marca da empresa do Dono
 *
 * A gestao multi-cliente da agencia (contas, modulos por plano) mora na
 * Central Orbital, nao no portal do Dono. O acento agora e cor livre por
 * tenant (src/lib/tema/paletas.ts + contas_tema), nao esta lista fixa.
 * ------------------------------------------------------------------ */

export const DOMINIO_PADRAO = "hub.merlos.com.br";

/** Cor de cada etapa no preview do funil (a mesma sequencia do kanban). */
export const CORES_DAS_ETAPAS: readonly string[] = [
  "var(--ciano)",
  "var(--primario)",
  "var(--atencao)",
  "var(--sucesso)",
];
