"use client";

import * as React from "react";
import { Check, Loader2, ShieldCheck } from "lucide-react";

import { Botao } from "@/components/ui/button";
import { Campo, Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import {
  integracoesMock,
  type Integracao,
  type ResultadoTeste,
  type SessaoQr,
} from "@/lib/mocks/configuracoes";
import { QrPlaceholder } from "./qr-placeholder";

export interface ModalConectarProps {
  aberto: boolean;
  integracao: Integracao;
  onFechar: () => void;
  aoConectar: (id: string) => void;
}

/**
 * Conectar integracao. O fluxo MUDA conforme `integracao.autenticacao`:
 *   qr        — WhatsApp: parear lendo o codigo
 *   oauth     — Meta/Google/marketplaces: autorizar na plataforma
 *   chave-api — Bling: colar a chave e testar
 * Tudo por tras do contrato ServicoIntegracoes (mock); o backend real cumpre a
 * mesma assinatura e esta tela nao muda.
 */
export function ModalConectar(props: ModalConectarProps) {
  const { integracao } = props;
  const titulo = `Conectar ${integracao.nome}`;

  if (integracao.autenticacao === "oauth") return <ViaOAuth {...props} titulo={titulo} />;
  if (integracao.autenticacao === "qr") return <ViaQr {...props} titulo={titulo} />;
  return <ViaChave {...props} titulo={titulo} />;
}

type ViewProps = ModalConectarProps & { titulo: string };

/* ------------------------------------------------------------------ *
 * OAuth — Meta, Google, marketplaces
 * ------------------------------------------------------------------ */
function ViaOAuth({ aberto, integracao, onFechar, aoConectar, titulo }: ViewProps) {
  const { toast } = useToast();
  const [autorizando, setAutorizando] = React.useState(false);

  async function autorizar() {
    setAutorizando(true);
    try {
      await integracoesMock.autorizar(integracao.id);
      aoConectar(integracao.id);
    } catch {
      toast(`Não foi possível autorizar com ${integracao.nome}. Tente de novo.`, "erro");
    } finally {
      setAutorizando(false);
    }
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo={titulo}
      className="max-w-[440px]"
      rodape={
        <>
          <Botao variante="fantasma" onClick={onFechar} disabled={autorizando}>
            Cancelar
          </Botao>
          <Botao variante="primario" onClick={autorizar} disabled={autorizando}>
            {autorizando && <Loader2 strokeWidth={1.5} aria-hidden="true" className="motion-safe:animate-spin" />}
            {autorizando ? `Abrindo ${integracao.nome}…` : `Autorizar com ${integracao.nome}`}
          </Botao>
        </>
      }
    >
      <p className="text-[13px] leading-relaxed text-txt-soft">
        Você será levado para o {integracao.nome} para autorizar o acesso. Depois de confirmar,
        voltamos aqui com a conexão pronta — sem copiar nenhuma chave.
      </p>
      <p className="mt-3.5 flex items-start gap-2 rounded-controle border border-borda-2 bg-elevated px-3.5 py-2.5 text-[12px] text-txt-muted">
        <ShieldCheck className="size-4 shrink-0 text-sucesso" strokeWidth={1.5} aria-hidden="true" />
        A Orbital só recebe permissão para o que este módulo precisa. Você revoga quando quiser no
        painel do {integracao.nome}.
      </p>
    </Modal>
  );
}

/* ------------------------------------------------------------------ *
 * QR — WhatsApp Business
 * ------------------------------------------------------------------ */
function ViaQr({ aberto, integracao, onFechar, aoConectar, titulo }: ViewProps) {
  const { toast } = useToast();
  const [qr, setQr] = React.useState<SessaoQr | null>(null);

  React.useEffect(() => {
    let vivo = true;
    setQr(null);
    integracoesMock.gerarQr(integracao.id).then((sessao) => {
      if (!vivo) return;
      setQr(sessao);
      // No real, o pareamento chega por webhook/poll; aqui o mock resolve sozinho.
      integracoesMock
        .aguardarPareamento(integracao.id)
        .then(() => vivo && aoConectar(integracao.id))
        .catch(() => vivo && toast("O pareamento expirou. Gere um novo código.", "atencao"));
    });
    return () => {
      vivo = false;
    };
  }, [integracao.id, aoConectar, toast]);

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo={titulo}
      className="max-w-[440px]"
      rodape={
        <Botao variante="fantasma" onClick={onFechar}>
          Cancelar
        </Botao>
      }
    >
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div
          className="shrink-0 rounded-card border border-borda-2 p-2.5"
          style={{ background: "var(--qr-fundo)" }}
        >
          {qr ? (
            <QrPlaceholder seed={qr.payload} />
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
    </Modal>
  );
}

/* ------------------------------------------------------------------ *
 * Chave de API — Bling e afins
 * ------------------------------------------------------------------ */
function ViaChave({ aberto, integracao, onFechar, aoConectar, titulo }: ViewProps) {
  const { toast } = useToast();
  const [chave, setChave] = React.useState("");
  const [testando, setTestando] = React.useState(false);
  const [conectando, setConectando] = React.useState(false);
  const [resultado, setResultado] = React.useState<ResultadoTeste | null>(null);

  async function testar() {
    if (!chave.trim()) {
      toast("Cole a chave de API antes de testar.", "atencao");
      return;
    }
    setTestando(true);
    try {
      const saida = await integracoesMock.testarConexao(integracao.id, chave);
      setResultado(saida);
      if (!saida.ok) toast(saida.mensagem, "atencao");
    } catch {
      setResultado(null);
      toast("Não conseguimos falar com o serviço agora. Tente de novo.", "erro");
    } finally {
      setTestando(false);
    }
  }

  async function conectar() {
    setConectando(true);
    try {
      await integracoesMock.conectar(integracao.id, chave);
      aoConectar(integracao.id);
    } catch {
      toast("Não conseguimos concluir a conexão. Tente de novo.", "erro");
    } finally {
      setConectando(false);
    }
  }

  const testeOk = resultado?.ok === true;

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo={titulo}
      className="max-w-[440px]"
      rodape={
        <>
          <Botao variante="secundario" onClick={testar} disabled={testando || conectando}>
            {testando && <Loader2 strokeWidth={1.5} aria-hidden="true" className="motion-safe:animate-spin" />}
            {testando ? "Testando…" : "Testar conexão"}
          </Botao>
          <Botao
            variante="sucesso"
            onClick={conectar}
            disabled={!testeOk || conectando}
            title={testeOk ? undefined : "Teste a conexão primeiro"}
          >
            {conectando && <Loader2 strokeWidth={1.5} aria-hidden="true" className="motion-safe:animate-spin" />}
            {conectando ? "Conectando…" : "Conectar"}
          </Botao>
        </>
      }
    >
      <ol className="flex flex-col gap-3">
        {[
          `Acesse o painel do ${integracao.nome} e gere uma chave de API em Configurações → Integrações.`,
          "Cole a chave aqui embaixo.",
          "Teste a conexão. A primeira sincronização leva alguns minutos.",
        ].map((passo, i) => (
          <li key={passo} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-[22px] shrink-0 items-center justify-center rounded-pill bg-primario/20 text-[11px] font-bold text-violet-soft"
            >
              {i + 1}
            </span>
            <span className="text-[13px] leading-relaxed text-txt-soft">{passo}</span>
          </li>
        ))}
      </ol>

      <div className="mt-3.5">
        <Campo label="Chave de API">
          <Input
            value={chave}
            onChange={(e) => {
              setChave(e.target.value);
              setResultado(null);
            }}
            placeholder="Cole aqui a chave"
            className="font-mono"
            autoFocus
          />
        </Campo>
      </div>

      {resultado?.ok && (
        <p className="mt-3 flex items-center gap-2 rounded-controle border border-sucesso/35 bg-sucesso/8 px-3.5 py-2.5 text-[12.5px] text-sucesso">
          <Check className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          {resultado.mensagem}
        </p>
      )}

      {resultado && !resultado.ok && (
        <p role="alert" className="mt-3 rounded-controle border border-erro/35 bg-erro/8 px-3.5 py-2.5 text-[12.5px] text-erro">
          {resultado.mensagem}
        </p>
      )}
    </Modal>
  );
}
