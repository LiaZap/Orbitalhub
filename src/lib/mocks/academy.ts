/**
 * Orbital Academy — trilhas de treinamento (dados de exemplo tipados).
 *
 * Coerencia (docs/regras-negocio.md secao 4) — nunca inventar numero solto:
 *   - A trilha "Atendimento via WhatsApp" e a MESMA que o Painel do Vendedor
 *     mostra em andamento: TRILHA_EM_ANDAMENTO (src/lib/mocks/painel.ts) manda
 *     no titulo e no progresso (60%). Aqui so acrescentamos as 6 aulas que
 *     somam os 45min do resumo. Mudou la, muda aqui.
 *   - As 4 trilhas, as 6 aulas da trilha de WhatsApp e o quiz (pergunta,
 *     alternativas e feedback) sao os do prototipo hi-fi.
 *
 * White-label: o nome da conta entra por parametro (`trilhasDaConta`) — nada de
 * "Merlos" hardcodado. Numa escola a mesma tela fala o nome da escola.
 *
 * Progresso NAO e derivado da contagem de aulas concluidas: a aula "atual" conta
 * parcialmente (3 de 6 concluidas + a 4a em andamento = os 60% do Painel). Por
 * isso `progresso` e explicito em cada trilha.
 *
 * FONTE DA VERDADE do progresso em runtime = tabela `contas_trilhas_progresso`
 * (por tenant), sobreposta ao catalogo por `listarTrilhas`. O CATALOGO
 * (`trilhasDaConta`: aulas/quiz/materiais, white-label) continua vivo e e lido
 * daqui. Os campos `progresso`/`concluidaEm` abaixo sao o valor INICIAL que
 * `scripts/seed-academy.mjs` espelha — nao religar a tela a eles (le do DB).
 */
import { TRILHA_EM_ANDAMENTO } from "@/lib/mocks/painel";

/* ------------------------------------------------------------------ *
 * Tipos
 * ------------------------------------------------------------------ */

export type EstadoAula = "concluida" | "atual" | "pendente";

export interface Aula {
  /** Posicao na trilha, comecando em 1. */
  n: number;
  titulo: string;
  /** mm:ss, como no prototipo. */
  duracao: string;
  estado: EstadoAula;
}

export interface OpcaoQuiz {
  id: number;
  texto: string;
}

export interface Quiz {
  pergunta: string;
  opcoes: readonly OpcaoQuiz[];
  /** `id` da alternativa certa. */
  correta: number;
  /** Feedback de acerto e de erro (o quiz ensina, nao reprova). */
  acerto: string;
  erro: string;
}

export type TipoMaterial = "pdf" | "link";

export interface Material {
  titulo: string;
  tipo: TipoMaterial;
}

/** Tom da capa. So cores fixas do design system (a capa e escura nos 2 temas). */
export type TomCapa = "primario" | "ciano" | "sucesso" | "atencao";

export interface Trilha {
  id: string;
  titulo: string;
  /** Duracao total da trilha (ex.: "45min"). */
  duracao: string;
  /** 0 a 100. Fonte da verdade do progresso — ver comentario do topo. */
  progresso: number;
  capa: TomCapa;
  aulas: readonly Aula[];
  materiais: readonly Material[];
  quiz: Quiz;
  /**
   * Data em que a trilha foi concluida ("4 de julho de 2026") — sai no
   * certificado. So existe quando progresso = 100. Fica GRAVADA no dado: um
   * certificado nao pode ter data que muda a cada dia que a tela abre.
   */
  concluidaEm?: string;
}

/* ------------------------------------------------------------------ *
 * Capas — gradiente ESCURO tingido com a cor do tom.
 * Mesmo padrao das thumbs de criativo: usa --thumb-base/--thumb-fundo (escuros
 * fixos nos dois temas) para a capa nao clarear no tema claro.
 * ------------------------------------------------------------------ */

export const GRADIENTE_CAPA: Record<TomCapa, string> = {
  primario:
    "linear-gradient(135deg, color-mix(in srgb, var(--primario) 22%, var(--thumb-base)), var(--thumb-fundo))",
  ciano:
    "linear-gradient(135deg, color-mix(in srgb, var(--ciano) 16%, var(--thumb-base)), var(--thumb-fundo))",
  sucesso:
    "linear-gradient(135deg, color-mix(in srgb, var(--sucesso) 14%, var(--thumb-base)), var(--thumb-fundo))",
  atencao:
    "linear-gradient(135deg, color-mix(in srgb, var(--atencao) 14%, var(--thumb-base)), var(--thumb-fundo))",
};

/** Barra de progresso: gradiente de marca na horizontal (tokens, sem hex). */
export const BARRA_PROGRESSO = "linear-gradient(90deg, var(--primario), var(--ciano))";

/* ------------------------------------------------------------------ *
 * Trilhas
 * ------------------------------------------------------------------ */

/**
 * As 4 trilhas do prototipo. `conta` e o nome do tenant (white-label).
 * Estados das aulas coerentes com o progresso de cada trilha.
 */
export function trilhasDaConta(conta: string): readonly Trilha[] {
  return [
    {
      // Titulo e progresso vem do Painel do Vendedor — nao redigitar.
      id: "whatsapp",
      titulo: TRILHA_EM_ANDAMENTO.titulo,
      duracao: "45min",
      progresso: TRILHA_EM_ANDAMENTO.progresso,
      capa: "primario",
      aulas: [
        { n: 1, titulo: `Boas-vindas e o jeito ${conta} de atender`, duracao: "05:10", estado: "concluida" },
        { n: 2, titulo: "Tom de voz e primeiras respostas", duracao: "07:45", estado: "concluida" },
        { n: 3, titulo: "Respostas rápidas na prática", duracao: "06:20", estado: "concluida" },
        { n: 4, titulo: "Etiquetas e organização das conversas", duracao: "08:32", estado: "atual" },
        { n: 5, titulo: "Agendando compromissos pelo chat", duracao: "09:05", estado: "pendente" },
        { n: 6, titulo: "Quiz final da trilha", duracao: "08:00", estado: "pendente" },
      ],
      materiais: [
        { titulo: "Guia de respostas rápidas", tipo: "pdf" },
        { titulo: `Modelo de etiquetas da ${conta}`, tipo: "link" },
      ],
      quiz: {
        pergunta:
          "Um cliente pergunta o preço de uma peça e depois some. Qual é a melhor próxima ação?",
        opcoes: [
          { id: 0, texto: "Esperar · se tiver interesse, ele volta" },
          { id: 1, texto: "Enviar follow-up no dia seguinte e agendar lembrete" },
          { id: 2, texto: "Mandar várias mensagens no mesmo dia até responder" },
        ],
        correta: 1,
        acerto: `Isso! Follow-up no dia seguinte com lembrete agendado é o padrão ${conta}.`,
        erro: "Quase · a resposta certa é o follow-up com lembrete no dia seguinte.",
      },
    },
    {
      id: "meta-ads",
      titulo: "Meta Ads para donos de negócio",
      duracao: "1h20",
      progresso: 25,
      capa: "ciano",
      aulas: [
        { n: 1, titulo: "O que a agência faz por você nos anúncios", duracao: "06:40", estado: "concluida" },
        { n: 2, titulo: "Lendo os números sem susto: leads, custo e retorno", duracao: "11:15", estado: "concluida" },
        { n: 3, titulo: "Quanto investir por mês", duracao: "09:30", estado: "atual" },
        { n: 4, titulo: "Públicos: quem vê o seu anúncio", duracao: "10:05", estado: "pendente" },
        { n: 5, titulo: "O que faz um criativo vender", duracao: "12:20", estado: "pendente" },
        { n: 6, titulo: "Do anúncio à conversa no WhatsApp", duracao: "08:50", estado: "pendente" },
        { n: 7, titulo: "Erros que queimam verba", duracao: "10:40", estado: "pendente" },
        { n: 8, titulo: "Quiz final da trilha", duracao: "10:00", estado: "pendente" },
      ],
      materiais: [
        { titulo: "Planilha de investimento mensal", tipo: "pdf" },
        { titulo: "Glossário: CPL, CTR e alcance", tipo: "link" },
      ],
      quiz: {
        pergunta:
          "Sua campanha trouxe muitos leads, mas quase ninguém compra. Por onde começar?",
        opcoes: [
          { id: 0, texto: "Aumentar o investimento para trazer ainda mais leads" },
          { id: 1, texto: "Olhar o atendimento: tempo de resposta e follow-up das conversas" },
          { id: 2, texto: "Trocar todos os criativos no mesmo dia" },
        ],
        correta: 1,
        acerto: "Isso! Lead parado no WhatsApp é venda perdida. Primeiro o atendimento.",
        erro: "Quase · antes de mexer na verba, olhe o atendimento das conversas que já chegaram.",
      },
    },
    {
      id: "processos",
      titulo: `Processos ${conta} · onboarding`,
      duracao: "30min",
      progresso: 100,
      // Trilha JA concluida: o certificado carrega a data em que ela terminou,
      // nao a data em que a tela foi aberta.
      concluidaEm: "4 de julho de 2026",
      capa: "sucesso",
      aulas: [
        { n: 1, titulo: "Como a equipe se organiza no Hub", duracao: "05:00", estado: "concluida" },
        { n: 2, titulo: "Quem faz o quê: papéis e permissões", duracao: "06:30", estado: "concluida" },
        { n: 3, titulo: "Checklists do dia a dia", duracao: "07:10", estado: "concluida" },
        { n: 4, titulo: "Pedindo criativos para a agência", duracao: "05:50", estado: "concluida" },
        { n: 5, titulo: "Quiz final da trilha", duracao: "05:30", estado: "concluida" },
      ],
      materiais: [
        { titulo: "Manual de onboarding da equipe", tipo: "pdf" },
        { titulo: "Checklist de primeira semana", tipo: "link" },
      ],
      quiz: {
        pergunta: "Chegou uma conversa nova e ninguém assumiu. O que a equipe faz?",
        opcoes: [
          { id: 0, texto: "Deixar em 'Não atribuídas' até alguém ver" },
          { id: 1, texto: "Assumir a conversa e registrar o atendimento" },
          { id: 2, texto: "Encaminhar para o Dono decidir" },
        ],
        correta: 1,
        acerto: "Isso! Conversa sem dono é cliente esperando. Assuma e registre.",
        erro: "Quase · a regra é assumir a conversa e registrar quem atendeu.",
      },
    },
    {
      id: "fotografia",
      titulo: "Fotografia de produto com celular",
      duracao: "35min",
      progresso: 0,
      capa: "atencao",
      aulas: [
        { n: 1, titulo: "Luz natural: a única que você precisa", duracao: "08:15", estado: "atual" },
        { n: 2, titulo: "Fundo, enquadramento e ângulos", duracao: "09:40", estado: "pendente" },
        { n: 3, titulo: "Edição rápida no celular", duracao: "09:05", estado: "pendente" },
        { n: 4, titulo: "Quiz final da trilha", duracao: "08:00", estado: "pendente" },
      ],
      materiais: [
        { titulo: "Guia de fotos para o catálogo", tipo: "pdf" },
        { titulo: "Referências de fundo e luz", tipo: "link" },
      ],
      quiz: {
        pergunta: "Qual é a melhor luz para fotografar um produto com o celular?",
        opcoes: [
          { id: 0, texto: "O flash do próprio celular" },
          { id: 1, texto: "Luz natural, perto de uma janela, sem sol direto" },
          { id: 2, texto: "A lâmpada do teto, com o produto na sombra" },
        ],
        correta: 1,
        acerto: "Isso! Janela sem sol direto é a luz mais bonita e de graça.",
        erro: "Quase · a luz da janela (sem sol direto) entrega o melhor resultado.",
      },
    },
  ];
}

/* ------------------------------------------------------------------ *
 * Derivados — a tela nunca recalcula texto na mao
 * ------------------------------------------------------------------ */

/** "6 aulas · 45min" — o mesmo resumo do card do Painel. */
export function resumoDaTrilha(trilha: Trilha): string {
  return `${trilha.aulas.length} aulas · ${trilha.duracao}`;
}

/** Rotulo abaixo da barra de progresso (prototipo: progressLabel). */
export function rotuloProgresso(trilha: Trilha): string {
  if (trilha.progresso >= 100) return "Concluído · certificado emitido";
  if (trilha.progresso <= 0) return "Começar trilha";
  return `${trilha.progresso}% concluído`;
}

export function trilhaConcluida(trilha: Trilha): boolean {
  return trilha.progresso >= 100;
}

/**
 * Aula que abre no player: a "atual"; se a trilha acabou, a ultima.
 * `undefined` quando a trilha nao tem aula publicada (a tela trata o vazio).
 */
export function aulaDeAbertura(trilha: Trilha): Aula | undefined {
  return trilha.aulas.find((a) => a.estado === "atual") ?? trilha.aulas.at(-1);
}

/**
 * Conclui a trilha (fim do quiz): 100%, todas as aulas marcadas e a data do
 * certificado CARIMBADA no dado (nunca recalculada na renderizacao).
 * Stand-in da futura server action `concluirTrilha()` — a UI nao muda quando
 * o backend chegar.
 */
export function concluirTrilha(trilha: Trilha, agora: Date = new Date()): Trilha {
  return {
    ...trilha,
    progresso: 100,
    concluidaEm: trilha.concluidaEm ?? dataPorExtenso(agora),
    aulas: trilha.aulas.map((aula) => ({ ...aula, estado: "concluida" as const })),
  };
}

/** Data do certificado: "12 de julho de 2026". Fuso de negócio UTC-3: a data é
 *  PERSISTIDA (concluirTrilhaAction) e o servidor de PRD roda em UTC — sem
 *  timeZone, à noite carimbaria o dia seguinte. */
export function dataPorExtenso(agora: Date): string {
  return agora.toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Sao_Paulo",
  });
}
