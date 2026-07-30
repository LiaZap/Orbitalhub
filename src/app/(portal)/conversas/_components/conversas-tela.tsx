"use client";

import * as React from "react";

import { useSessao } from "@/components/providers/sessao-provider";
import { useToast } from "@/components/ui/toast";
import {
  agendarCompromisso,
  atribuirConversa,
  enviarMensagem,
  marcarComoLida,
  resolverConversa,
  salvarAnotacao as salvarAnotacaoAction,
} from "@/lib/actions/conversas";
import { temPermissao } from "@/lib/auth/permissoes";
import { DIAS_DA_SEMANA, HOJE_DIA_DO_MES, horaTexto } from "@/lib/mocks/agenda";
import { corDoContato, iniciaisDoNome, rotuloHora } from "@/lib/inbox/formato";
import type { EventoInbox } from "@/lib/inbox/eventos";
import {
  aplicaFiltro,
  conversasVisiveis,
  filtroPadrao,
  filtrosDoPapel,
  nomeDoAtendente,
  type Conversa,
  type EtiquetaConversa,
  type FiltroConversa,
  type Mensagem,
} from "@/lib/mocks/conversas";
import { ChatConversa } from "./chat-conversa";
import { ListaConversas } from "./lista-conversas";
import { ModalAgendar } from "./modal-agendar";
import { ModalAtribuir } from "./modal-atribuir";
import { ModalWhatsapp } from "./modal-whatsapp";
import { PainelContato } from "./painel-contato";

interface ConversasTelaProps {
  conexao: { numero: string; conta: string; pareadoEm: string };
  /** Conversas do BANCO (o page.tsx lê do Postgres, filtrando pelo tenant). */
  conversasIniciais: Conversa[];
  /** Mensagens do banco, chaveadas pelo id (uuid) da conversa. */
  mensagensIniciais: Record<string, Mensagem[]>;
  /** Anotações da ficha, por conversa. */
  anotacoesIniciais: Record<string, string>;
}

/**
 * Conversas (CLIENT) — 3 colunas: lista 300px · chat · contato 280px.
 *
 * O papel vem de `useSessao()`: o segmented "VER COMO" da topbar troca a persona
 * em tempo real, e a lista precisa ser RE-RECORTADA na hora. Por isso o recorte
 * de RBAC e derivado (useMemo), nunca copiado para dentro do estado — estado
 * copiado envelhece e o Vendedor acabaria vendo conversa de outro atendente.
 */
export function ConversasTela({
  conexao,
  conversasIniciais,
  mensagensIniciais,
  anotacoesIniciais,
}: ConversasTelaProps) {
  const { sessao, papel } = useSessao();
  const { toast } = useToast();

  const [conversas, setConversas] = React.useState<Conversa[]>(() => [...conversasIniciais]);
  const [mensagens, setMensagens] = React.useState<Record<string, Mensagem[]>>(
    () => mensagensIniciais,
  );
  const [anotacoes, setAnotacoes] = React.useState<Record<string, string>>(() => anotacoesIniciais);

  const [selecionadaId, setSelecionadaId] = React.useState<string | null>(null);
  // `null` = ainda no padrao do papel. Guardar o padrao no estado o congelaria
  // na primeira persona; o Vendedor tem que cair sempre em "Minhas".
  const [filtro, setFiltro] = React.useState<FiltroConversa | null>(null);
  const [busca, setBusca] = React.useState("");
  const [modal, setModal] = React.useState<"qr" | "atribuir" | "agendar" | null>(null);

  const eu = nomeDoAtendente(papel);

  // O filtro escolhido tambem precisa ser RE-VALIDADO contra o papel: o Vendedor
  // nao tem o chip "Todas" (docs/regras-negocio.md, secao 7). Sem esta guarda,
  // trocar de persona no "VER COMO" deixaria o Vendedor com um filtro que ele
  // nao pode ter — e nenhum chip aceso na lista.
  const permitidos = filtrosDoPapel(papel);
  const filtroAtivo =
    filtro !== null && permitidos.some((o) => o.chave === filtro) ? filtro : filtroPadrao(papel);

  const visiveis = React.useMemo(() => conversasVisiveis(papel, conversas), [papel, conversas]);
  const listadas = React.useMemo(
    () => aplicaFiltro(visiveis, filtroAtivo, papel, busca),
    [visiveis, filtroAtivo, papel, busca],
  );

  // A conversa aberta tem que sair do conjunto VISIVEL, nao do id cru: ao trocar
  // de persona (ou ao atribuir a conversa a outra pessoa), o chat que ficou fora
  // do recorte some da tela em vez de continuar aberto.
  // Sem fallback para `visiveis[0]`: se a lista esta vazia (filtro/busca sem
  // resultado), o chat NAO pode abrir uma conversa que nao esta na lista.
  const atual = visiveis.find((c) => c.id === selecionadaId) ?? listadas[0] ?? null;

  // Ref da conversa aberta para o handler de realtime (que roda fora do render).
  const abertaRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    abertaRef.current = atual?.id ?? null;
  }, [atual?.id]);

  const idMsg = React.useRef(1_000_000);

  // Realtime (SSE): mensagens novas caem na tela ao vivo, sem reload. Só recebidas
  // são publicadas (o envio da loja já entra otimista), então não há eco duplicado.
  React.useEffect(() => {
    const fonte = new EventSource("/api/events?conta=merlos");
    fonte.onmessage = (e) => {
      let ev: EventoInbox;
      try {
        ev = JSON.parse(e.data) as EventoInbox;
      } catch {
        return;
      }
      if (ev.tipo !== "mensagem") return;

      // Chegou na conversa ABERTA: o backend contou +1, mas já foi lida agora —
      // persiste o zero para não reaparecer como não lida no próximo load.
      if (abertaRef.current === ev.conversaId) void marcarComoLida(ev.conversaId);

      setMensagens((atuais) => ({
        ...atuais,
        [ev.conversaId]: [
          ...(atuais[ev.conversaId] ?? []),
          { id: idMsg.current++, autor: ev.autor, texto: ev.texto, hora: rotuloHora(ev.criadoEm) },
        ],
      }));

      setConversas((atuais) => {
        const existe = atuais.some((c) => c.id === ev.conversaId);
        const aberta = abertaRef.current === ev.conversaId;
        if (existe) {
          return atuais.map((c) =>
            c.id === ev.conversaId
              ? { ...c, previa: ev.texto, hora: rotuloHora(ev.criadoEm), naoLidas: aberta ? 0 : c.naoLidas + 1 }
              : c,
          );
        }
        const nova: Conversa = {
          id: ev.conversaId,
          canal: ev.canal as Conversa["canal"],
          nome: ev.contatoNome,
          iniciais: iniciaisDoNome(ev.contatoNome),
          cor: corDoContato(ev.contatoIdentificador),
          previa: ev.texto,
          hora: rotuloHora(ev.criadoEm),
          naoLidas: 1,
          etiqueta: (ev.etiqueta as EtiquetaConversa) ?? "Lead novo",
          atribuidaA: null,
          status: "Aberta",
          telefone: ev.contatoIdentificador,
          pedidos: [],
          compromisso: null,
        };
        return [nova, ...atuais];
      });
    };
    return () => fonte.close();
  }, []);

  function abrir(id: string) {
    setSelecionadaId(id);
    setConversas((atuais) => atuais.map((c) => (c.id === id ? { ...c, naoLidas: 0 } : c)));
    // Persiste o "lida" no banco (best-effort) — só se havia algo a zerar.
    const tinha = conversas.find((c) => c.id === id)?.naoLidas ?? 0;
    if (tinha > 0) void marcarComoLida(id);
  }

  async function enviar(texto: string, ehNota: boolean) {
    if (!atual) return;
    const alvo = atual;
    const agora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const nova: Mensagem = { id: Date.now(), autor: ehNota ? "nota" : "enviada", texto, hora: agora };

    // Otimista: aparece na hora; a action persiste no banco e despacha na Uazapi.
    setMensagens((atuais) => ({ ...atuais, [alvo.id]: [...(atuais[alvo.id] ?? []), nova] }));
    if (!ehNota) {
      setConversas((atuais) =>
        atuais.map((c) => (c.id === alvo.id ? { ...c, previa: texto, hora: agora } : c)),
      );
    }

    const r = await enviarMensagem({ conversaId: alvo.id, texto, ehNota });
    if (!r.ok) {
      toast(r.aviso ?? "Não foi possível enviar. Tente de novo.", "erro");
      return;
    }
    if (ehNota) {
      toast("Nota interna salva · o cliente não vê", "atencao");
    } else if (r.despachada) {
      toast(`Mensagem enviada para ${alvo.nome}`, "sucesso");
    } else {
      // Persistiu no inbox, mas a Uazapi não despachou (sem instância conectada).
      toast(r.aviso ?? "Mensagem salva · aguardando conexão do WhatsApp", "atencao");
    }
  }

  async function atribuir(atendente: string) {
    if (!atual) return;
    const alvo = atual;
    const anterior = alvo.atribuidaA;
    // Otimista + fecha o modal; a action persiste com RBAC + tenant.
    setConversas((atuais) =>
      atuais.map((c) => (c.id === alvo.id ? { ...c, atribuidaA: atendente } : c)),
    );
    setModal(null);

    const r = await atribuirConversa({ conversaId: alvo.id, atendente });
    if (!r.ok) {
      // desfaz o otimista
      setConversas((atuais) =>
        atuais.map((c) => (c.id === alvo.id ? { ...c, atribuidaA: anterior } : c)),
      );
      toast(r.aviso ?? "Não foi possível atribuir. Tente de novo.", "erro");
      return;
    }
    toast(
      atendente === eu
        ? `Conversa de ${alvo.nome} atribuída a você`
        : `Conversa de ${alvo.nome} atribuída a ${atendente}`,
      "primario",
    );
  }

  async function resolver() {
    if (!atual) return;
    const alvo = atual;
    setConversas((atuais) =>
      atuais.map((c) => (c.id === alvo.id ? { ...c, status: "Resolvida" } : c)),
    );
    const r = await resolverConversa(alvo.id);
    if (!r.ok) {
      setConversas((atuais) =>
        atuais.map((c) => (c.id === alvo.id ? { ...c, status: alvo.status } : c)),
      );
      toast(r.aviso ?? "Não foi possível resolver. Tente de novo.", "erro");
      return;
    }
    toast(`Conversa com ${alvo.nome} marcada como resolvida`, "sucesso");
  }

  async function agendar(titulo: string, dia: number, inicio: number, lembrete: boolean) {
    if (!atual) return;
    const alvo = atual;
    // Rótulo otimista da ficha no MESMO formato da query ("Título · DD/MM HH:MM").
    const numero = DIAS_DA_SEMANA[dia]?.numero ?? HOJE_DIA_DO_MES;
    const compromisso = `${titulo} · ${String(numero).padStart(2, "0")}/07 ${horaTexto(inicio)}`;
    setConversas((atuais) =>
      atuais.map((c) => (c.id === alvo.id ? { ...c, compromisso } : c)),
    );
    setModal(null);
    const r = await agendarCompromisso({ conversaId: alvo.id, titulo, dia, inicio, lembrete });
    if (!r.ok) {
      setConversas((atuais) =>
        atuais.map((c) => (c.id === alvo.id ? { ...c, compromisso: alvo.compromisso } : c)),
      );
      toast(r.aviso ?? "Não foi possível agendar. Tente de novo.", "erro");
      return;
    }
    toast(
      lembrete
        ? `Compromisso agendado com ${alvo.nome} · lembrete por WhatsApp`
        : `Compromisso agendado com ${alvo.nome}`,
      "sucesso",
    );
  }

  async function salvarAnotacao(texto: string) {
    if (!atual) return;
    const alvo = atual;
    setAnotacoes((atuais) => ({ ...atuais, [alvo.id]: texto }));
    const r = await salvarAnotacaoAction(alvo.id, texto);
    if (!r.ok) {
      toast(r.aviso ?? "Não foi possível salvar a anotação.", "erro");
      return;
    }
    toast(`Anotação salva na ficha de ${alvo.nome}`, "sucesso");
  }

  // O page.tsx ja barrou a sessao do SERVIDOR. Aqui o papel pode mudar em runtime
  // (segmented "VER COMO"): a Equipe Orbital nao tem "conversas:ver" (docs/rbac.md)
  // e nao pode continuar vendo a fila do cliente so porque a rota ja estava aberta.
  if (!temPermissao(sessao, "conversas:ver")) return null;

  return (
    <div className="flex min-h-0 min-w-[960px] flex-1">
      <ListaConversas
        conversas={listadas}
        selecionadaId={atual?.id ?? null}
        filtro={filtroAtivo}
        papel={papel}
        busca={busca}
        onBuscar={setBusca}
        onFiltrar={setFiltro}
        onAbrir={abrir}
        onVerConexao={() => setModal("qr")}
      />

      <ChatConversa
        conversa={atual}
        mensagens={atual ? (mensagens[atual.id] ?? []) : []}
        eu={eu}
        onEnviar={enviar}
        onAtribuir={() => setModal("atribuir")}
        onResolver={resolver}
      />

      <PainelContato
        conversa={atual}
        anotacao={atual ? (anotacoes[atual.id] ?? "") : ""}
        onSalvarAnotacao={salvarAnotacao}
        onAgendar={() => setModal("agendar")}
      />

      <ModalWhatsapp aberto={modal === "qr"} conexao={conexao} onFechar={() => setModal(null)} />

      {atual && (
        <>
          <ModalAtribuir
            aberto={modal === "atribuir"}
            conversa={atual}
            eu={eu}
            onFechar={() => setModal(null)}
            onAtribuir={atribuir}
          />
          <ModalAgendar
            aberto={modal === "agendar"}
            conversa={atual}
            onFechar={() => setModal(null)}
            onAgendar={agendar}
          />
        </>
      )}
    </div>
  );
}
