"use client";

import * as React from "react";
import { Plus } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";
import { CardKpi } from "@/components/ui/card-kpi";
import { useToast } from "@/components/ui/toast";
import { criarCobrancaAction } from "@/lib/actions/cobrancas";
import { temPermissao } from "@/lib/auth/permissoes";
import {
  criarCobranca,
  kpisDeCobrancas,
  whatsappMock,
  type Cobranca,
  type NovaCobranca,
} from "@/lib/mocks/cobrancas";
import { ListaCobrancas } from "./lista-cobrancas";
import { ModalNovaCobranca } from "./modal-nova-cobranca";

export interface CobrancasClienteProps {
  cobrancasIniciais: readonly Cobranca[];
}

/**
 * Cobrancas / Orcamentos.
 *
 * Nichos: TUDO que nomeia a tela vem do preset do tenant (useSessao().nicho) —
 * titulo, botao de criacao e placeholder. Em uma escola esta mesma tela se
 * chama "Matriculas & Mensalidades" e o botao vira "Nova matricula".
 *
 * RBAC: so o Dono chega aqui. O guard abaixo e a rede de seguranca da UI para
 * a troca de persona do "VER COMO" (a page do servidor ja barrou o acesso).
 */
export function CobrancasCliente({ cobrancasIniciais }: CobrancasClienteProps) {
  const { sessao, nicho } = useSessao();
  const { toast } = useToast();

  const [itens, setItens] = React.useState<readonly Cobranca[]>(cobrancasIniciais);
  const [modalAberto, setModalAberto] = React.useState(false);
  /** Numero do documento em envio — a linha mostra o spinner. */
  const [enviando, setEnviando] = React.useState<string | null>(null);

  // Contagem carregada do banco NESTE load — base para "criados nesta sessão".
  // Congelada (useRef): recarregar zera o delta, sem drift.
  const baseInicial = React.useRef(cobrancasIniciais.length).current;
  const kpis = kpisDeCobrancas(itens, baseInicial);

  if (!temPermissao(sessao, "cobrancas:ver")) return null;

  async function enviarPorWhatsApp(cobranca: Cobranca) {
    setEnviando(cobranca.numero);
    try {
      await whatsappMock.enviarDocumento({
        numero: cobranca.numero,
        cliente: cobranca.cliente,
        lembrete: true,
      });
      toast(`${cobranca.numero} enviado por WhatsApp para ${cobranca.cliente}`, "sucesso");
    } catch {
      toast("Não foi possível enviar por WhatsApp. Tente de novo.", "erro");
    } finally {
      setEnviando(null);
    }
  }

  /** Rejeita quando a criação falha: o modal segue aberto com o que foi digitado. */
  async function criar(dados: NovaCobranca) {
    const r = await criarCobrancaAction(dados);
    if (!r.ok || !r.numero) {
      throw new Error(r.aviso ?? "Não foi possível criar a cobrança.");
    }
    // Usa o número AUTORITATIVO do servidor (não o otimista do cliente).
    const nova: Cobranca = { ...criarCobranca(dados, itens), numero: r.numero };
    setItens((atuais) => [nova, ...atuais]);
    setModalAberto(false);
    toast(
      `${nova.numero} enviado por WhatsApp para ${nova.cliente}` +
        (dados.lembrete ? " · lembrete 1 dia antes do vencimento" : ""),
      "sucesso",
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7">
      <header className="mb-4.5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[32px] font-bold text-txt-primary">
            {nicho.cobrancaTitulo}
          </h1>
          <p className="mt-1 text-[13px] text-txt-muted">
            Crie, envie por WhatsApp e acompanhe até o pagamento · PIX, boleto ou cartão
          </p>
        </div>

        <Botao onClick={() => setModalAberto(true)}>
          <Plus strokeWidth={1.5} aria-hidden="true" />
          {nicho.documento}
        </Botao>
      </header>

      <div className="mb-4.5 grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3.5">
        {kpis.map((kpi, i) => (
          <CardKpi key={kpi.label} label={kpi.label} valor={kpi.valor} indice={i} />
        ))}
      </div>

      {itens.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-card border border-borda bg-surface px-8 py-14 text-center motion-safe:animate-rise">
          <AnelOrbital tamanho={64}>
            <span className="text-[22px]">🛰️</span>
          </AnelOrbital>
          <div>
            <p className="font-display text-[17px] font-medium text-txt-primary">
              Nada em órbita por aqui
            </p>
            <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-txt-muted">
              Nenhum documento enviado ainda. Crie o primeiro: o cliente recebe o link no
              WhatsApp e você acompanha até o pagamento.
            </p>
          </div>
          <Botao onClick={() => setModalAberto(true)}>
            <Plus strokeWidth={1.5} aria-hidden="true" />
            {nicho.documento}
          </Botao>
        </div>
      ) : (
        <ListaCobrancas itens={itens} enviando={enviando} onEnviar={enviarPorWhatsApp} />
      )}

      {modalAberto && (
        <ModalNovaCobranca
          aberto
          onFechar={() => setModalAberto(false)}
          aoCriar={criar}
        />
      )}
    </div>
  );
}
