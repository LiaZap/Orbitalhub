"use client";

import * as React from "react";
import { ArrowLeft, Check, Copy, Loader2 } from "lucide-react";

import { Botao } from "@/components/ui/button";
import { Campo, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import {
  PROVEDORES_WHATSAPP,
  conexaoWhatsAppMock,
  webhookUazapi,
  type InstanciaUazapi,
  type ProvedorWhatsApp,
  type ResultadoInstancia,
} from "@/lib/mocks/whatsapp";
import { cn } from "@/lib/utils";
import { QrPlaceholder } from "./qr-placeholder";

export interface ModalWhatsAppProps {
  aberto: boolean;
  onFechar: () => void;
  aoConectar: (id: string) => void;
}

type Etapa = "provedor" | "oficial" | "instancia" | "qr";

/**
 * Conectar WhatsApp — o cliente escolhe o PROVEDOR (docs/regras-negocio.md):
 *   oficial (Meta Cloud API) -> autoriza no Meta Business
 *   uazapi (nao oficial)     -> informa a instancia e pareia por QR
 * Tudo por tras de ServicoConexaoWhatsApp (mock); o backend real cumpre a mesma
 * assinatura e esta tela nao muda.
 */
export function ModalWhatsApp({ aberto, onFechar, aoConectar }: ModalWhatsAppProps) {
  const [etapa, setEtapa] = React.useState<Etapa>("provedor");
  const [instancia, setInstancia] = React.useState<InstanciaUazapi | null>(null);
  const conectar = () => aoConectar("whatsapp");

  const titulos: Record<Etapa, string> = {
    provedor: "Conectar WhatsApp",
    oficial: "WhatsApp · API Oficial",
    instancia: "WhatsApp · Uazapi",
    qr: "Parear aparelho",
  };

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo={titulos[etapa]}
      className="max-w-[460px]"
      rodape={etapa === "provedor" ? <Botao variante="fantasma" onClick={onFechar}>Cancelar</Botao> : undefined}
    >
      {etapa !== "provedor" && (
        <button
          type="button"
          onClick={() => setEtapa("provedor")}
          className="mb-3 flex items-center gap-1.5 rounded-controle text-[12px] text-txt-muted transition-colors hover:text-txt-primary focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
          Trocar provedor
        </button>
      )}

      {etapa === "provedor" && (
        <EscolhaProvedor
          onEscolher={(p: ProvedorWhatsApp) => setEtapa(p === "oficial" ? "oficial" : "instancia")}
        />
      )}
      {etapa === "oficial" && <ViaOficial aoConectar={conectar} />}
      {etapa === "instancia" && (
        <ViaInstancia
          aoValidar={(inst) => {
            setInstancia(inst);
            setEtapa("qr");
          }}
        />
      )}
      {etapa === "qr" && instancia && <ViaQr instancia={instancia} aoConectar={conectar} />}
    </Modal>
  );
}

/* ---------- escolha de provedor ---------- */
function EscolhaProvedor({ onEscolher }: { onEscolher: (p: ProvedorWhatsApp) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-[13px] text-txt-soft">Como você quer conectar o WhatsApp da loja?</p>
      {PROVEDORES_WHATSAPP.map((prov) => (
        <button
          key={prov.chave}
          type="button"
          onClick={() => onEscolher(prov.chave)}
          className={cn(
            "flex flex-col gap-1 rounded-card border border-borda-2 bg-surface p-3.5 text-left",
            "transition-colors duration-150 ease-out hover:border-primario/50",
            "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
          )}
        >
          <span className="flex items-center gap-2">
            <span className="text-[14px] font-semibold text-txt-primary">{prov.nome}</span>
            <span className="rounded-pill bg-elevated px-2 py-0.5 text-[10.5px] font-medium text-txt-muted">
              {prov.selo}
            </span>
          </span>
          <span className="text-[12px] leading-relaxed text-txt-muted">{prov.descricao}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- API oficial (Meta) ---------- */
function ViaOficial({ aoConectar }: { aoConectar: () => void }) {
  const { toast } = useToast();
  const [autorizando, setAutorizando] = React.useState(false);

  async function autorizar() {
    setAutorizando(true);
    try {
      await conexaoWhatsAppMock.autorizarOficial();
      aoConectar();
    } catch {
      toast("Não foi possível autorizar com o Meta. Tente de novo.", "erro");
    } finally {
      setAutorizando(false);
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      <p className="text-[13px] leading-relaxed text-txt-soft">
        Você será levado para o Meta Business para conectar o número oficial. Depois de confirmar,
        voltamos com a conexão pronta. As mensagens fora da janela de 24h usam templates aprovados.
      </p>
      <Botao variante="primario" onClick={autorizar} disabled={autorizando} className="w-full">
        {autorizando && <Loader2 strokeWidth={1.5} aria-hidden="true" className="motion-safe:animate-spin" />}
        {autorizando ? "Abrindo Meta Business…" : "Autorizar com Meta"}
      </Botao>
    </div>
  );
}

/* ---------- Uazapi: instancia ---------- */
function ViaInstancia({ aoValidar }: { aoValidar: (inst: InstanciaUazapi) => void }) {
  const { toast } = useToast();
  const [baseUrl, setBaseUrl] = React.useState("");
  const [token, setToken] = React.useState("");
  const [validando, setValidando] = React.useState(false);
  const [resultado, setResultado] = React.useState<ResultadoInstancia | null>(null);

  async function validar() {
    setValidando(true);
    try {
      const inst = { baseUrl, token };
      const saida = await conexaoWhatsAppMock.validarInstancia(inst);
      setResultado(saida);
      if (saida.ok) {
        aoValidar(inst);
      } else {
        toast(saida.mensagem, "atencao");
      }
    } catch {
      toast("Não conseguimos falar com a Uazapi agora. Tente de novo.", "erro");
    } finally {
      setValidando(false);
    }
  }

  return (
    <div className="flex flex-col gap-3.5">
      <p className="text-[13px] leading-relaxed text-txt-soft">
        Pegue a URL e o token da sua instância no painel da Uazapi.
      </p>
      <Campo label="URL da instância">
        <Input
          value={baseUrl}
          onChange={(e) => {
            setBaseUrl(e.target.value);
            setResultado(null);
          }}
          placeholder="https://sua-inst.uazapi.com"
          className="font-mono text-[13px]"
          autoFocus
        />
      </Campo>
      <Campo label="Token da instância">
        <Input
          value={token}
          onChange={(e) => {
            setToken(e.target.value);
            setResultado(null);
          }}
          placeholder="Cole o token"
          className="font-mono text-[13px]"
        />
      </Campo>

      {resultado && !resultado.ok && (
        <p role="alert" className="rounded-controle border border-erro/35 bg-erro/8 px-3.5 py-2.5 text-[12.5px] text-erro">
          {resultado.mensagem}
        </p>
      )}

      <Botao variante="primario" onClick={validar} disabled={validando || !baseUrl.trim() || !token.trim()} className="w-full">
        {validando && <Loader2 strokeWidth={1.5} aria-hidden="true" className="motion-safe:animate-spin" />}
        {validando ? "Validando instância…" : "Validar e parear"}
      </Botao>
    </div>
  );
}

/* ---------- Uazapi: QR ---------- */
function ViaQr({ instancia, aoConectar }: { instancia: InstanciaUazapi; aoConectar: () => void }) {
  const { toast } = useToast();
  const [qr, setQr] = React.useState<string | null>(null);
  const webhook = React.useMemo(
    () => webhookUazapi(typeof window !== "undefined" ? window.location.origin : "https://hub.orbital.app"),
    [],
  );

  React.useEffect(() => {
    let vivo = true;
    conexaoWhatsAppMock.gerarQr(instancia).then((sessao) => {
      if (!vivo) return;
      setQr(sessao.payload);
      conexaoWhatsAppMock
        .aguardarPareamento(instancia)
        .then(() => conexaoWhatsAppMock.configurarWebhook(instancia, webhook))
        .then(() => vivo && aoConectar())
        .catch(() => vivo && toast("O pareamento expirou. Gere um novo código.", "atencao"));
    });
    return () => {
      vivo = false;
    };
  }, [instancia, webhook, aoConectar, toast]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div className="shrink-0 rounded-card border border-borda-2 p-2.5" style={{ background: "var(--qr-fundo)" }}>
          {qr ? (
            <QrPlaceholder seed={qr} />
          ) : (
            <div className="flex size-[148px] items-center justify-center">
              <Loader2 className="size-6 text-txt-faint motion-safe:animate-spin" strokeWidth={1.5} />
            </div>
          )}
        </div>
        <div className="flex-1">
          <ol className="flex flex-col gap-2 text-[13px] leading-relaxed text-txt-soft">
            <li>1. Abra o WhatsApp Business no celular da loja.</li>
            <li>2. Toque em Aparelhos conectados → Conectar aparelho.</li>
            <li>3. Aponte a câmera para este código.</li>
          </ol>
          <p className="mt-3.5 flex items-center gap-2 text-[12.5px] text-txt-muted">
            <Loader2 className="size-4 motion-safe:animate-spin" strokeWidth={1.5} aria-hidden="true" />
            Aguardando leitura…
          </p>
        </div>
      </div>

      <div className="rounded-controle border border-borda-2 bg-elevated px-3.5 py-2.5">
        <p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium tracking-[0.05em] text-txt-muted uppercase">
          Webhook de mensagens
        </p>
        <p className="flex items-center gap-2 font-mono text-[11.5px] break-all text-txt-soft">
          <Check className="size-3.5 shrink-0 text-sucesso" strokeWidth={1.5} aria-hidden="true" />
          {webhook}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-txt-faint">
          <Copy className="size-3 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          Registrado na instância com os eventos messages e connection.
        </p>
      </div>
    </div>
  );
}
