"use client";

import * as React from "react";
import { Check, Paperclip, Send } from "lucide-react";

import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import {
  RESPOSTAS_RAPIDAS,
  type Conversa,
  type Mensagem,
  type StatusConversa,
} from "@/lib/mocks/conversas";
import { cn } from "@/lib/utils";

const COR_STATUS: Record<StatusConversa, string> = {
  Aberta: "text-ciano",
  Aguardando: "text-atencao",
  Resolvida: "text-sucesso",
};

interface ChatConversaProps {
  conversa: Conversa | null;
  mensagens: readonly Mensagem[];
  /** Nome do usuario logado, como aparece em `atribuidaA`. */
  eu: string;
  onEnviar: (texto: string, ehNota: boolean) => void;
  onAtribuir: () => void;
  onResolver: () => void;
}

/** Coluna 2 (flexivel): cabecalho, balões e composer com nota interna. */
export function ChatConversa({
  conversa,
  mensagens,
  eu,
  onEnviar,
  onAtribuir,
  onResolver,
}: ChatConversaProps) {
  const { toast } = useToast();
  const [rascunho, setRascunho] = React.useState("");
  const [modoNota, setModoNota] = React.useState(false);
  const fimDaLista = React.useRef<HTMLDivElement>(null);

  // Rolar para a ultima mensagem ao abrir a conversa e a cada envio.
  React.useEffect(() => {
    fimDaLista.current?.scrollIntoView({ block: "end" });
  }, [conversa?.id, mensagens.length]);

  if (!conversa) return <ChatVazio />;

  function enviar() {
    const texto = rascunho.trim();
    if (texto === "") {
      toast("Escreva uma mensagem antes de enviar", "erro");
      return;
    }
    onEnviar(texto, modoNota);
    setRascunho("");
    setModoNota(false);
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-borda px-5 py-3">
        <span
          aria-hidden="true"
          className="flex size-[38px] shrink-0 items-center justify-center rounded-pill text-[13px] font-semibold"
          style={{
            background: `color-mix(in srgb, ${conversa.cor} 15%, transparent)`,
            color: conversa.cor,
          }}
        >
          {conversa.iniciais}
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[14px] font-semibold text-txt-primary">{conversa.nome}</h2>
          <p className="truncate text-[11.5px] text-txt-muted">
            {conversa.telefone} ·{" "}
            <span className={cn("font-medium", COR_STATUS[conversa.status])}>
              {conversa.status}
            </span>
          </p>
        </div>

        {conversa.atribuidaA ? (
          <span className="rounded-pill border border-borda bg-surface px-3 py-[5px] text-[12px] whitespace-nowrap text-txt-muted">
            Atendido por{" "}
            <b className="font-semibold text-txt-primary">
              {conversa.atribuidaA === eu ? "você" : conversa.atribuidaA}
            </b>
          </span>
        ) : (
          <Botao
            variante="secundario"
            tamanho="sm"
            onClick={onAtribuir}
            className="border-primario/60 text-primario hover:border-primario hover:bg-primario/10 hover:text-primario"
          >
            Atribuir a…
          </Botao>
        )}

        <Botao
          variante="fantasma"
          tamanho="sm"
          onClick={onResolver}
          disabled={conversa.status === "Resolvida"}
          title="Marcar a conversa como resolvida"
          className="border border-borda-3 hover:text-sucesso"
        >
          <Check className="size-4" strokeWidth={1.5} aria-hidden="true" />
          Resolver
        </Botao>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-x-hidden overflow-y-auto bg-deep p-5">
        {mensagens.map((m, i) => (
          <Balao key={m.id} mensagem={m} indice={i} />
        ))}
        <div ref={fimDaLista} />
      </div>

      <div className="shrink-0 border-t border-borda px-5 py-3">
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {RESPOSTAS_RAPIDAS.map((resposta) => (
            <button
              key={resposta.rotulo}
              type="button"
              onClick={() => setRascunho(resposta.texto)}
              className={cn(
                "cursor-pointer rounded-pill border border-borda-2 bg-surface px-3 py-[5px]",
                "text-[11.5px] text-txt-muted transition-colors duration-150 ease-out",
                "hover:border-primario/50 hover:text-txt-primary",
              )}
            >
              {resposta.rotulo}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setModoNota((n) => !n)}
            aria-pressed={modoNota}
            className={cn(
              "cursor-pointer rounded-pill border px-3 py-[5px] text-[11.5px] font-medium",
              "transition-colors duration-150 ease-out",
              modoNota
                ? "border-atencao/50 bg-atencao/15 text-atencao"
                : "border-borda-2 bg-transparent text-txt-muted hover:text-txt-primary",
            )}
          >
            Nota interna
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <Botao
            variante="fantasma"
            tamanho="icone"
            aria-label="Anexar arquivo"
            onClick={() => toast("Em breve: enviar fotos e catálogos direto do Hub", "primario")}
          >
            <Paperclip className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
          </Botao>

          <Input
            aria-label={modoNota ? "Escrever nota interna" : "Escrever mensagem"}
            value={rascunho}
            onChange={(e) => setRascunho(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                enviar();
              }
            }}
            placeholder={
              modoNota ? "Nota interna · só a equipe vê…" : "Escreva uma mensagem…"
            }
            className={cn(
              "h-[38px] bg-surface text-[13px]",
              modoNota && "border-atencao/40 bg-atencao/8",
            )}
          />

          <Botao
            tamanho="icone"
            onClick={enviar}
            aria-label={modoNota ? "Salvar nota interna" : "Enviar mensagem"}
            className="size-[38px] shrink-0"
          >
            <Send className="size-4" strokeWidth={1.5} aria-hidden="true" />
          </Botao>
        </div>
      </div>
    </div>
  );
}

function Balao({ mensagem, indice }: { mensagem: Mensagem; indice: number }) {
  const enviada = mensagem.autor === "enviada";
  const nota = mensagem.autor === "nota";

  return (
    <div
      className={cn(
        "flex motion-safe:animate-rise",
        enviada || nota ? "justify-end" : "justify-start",
      )}
      style={{ animationDelay: `${Math.min(indice, 6) * 40}ms` }}
    >
      <div
        className={cn(
          "max-w-[68%] px-3.5 py-2.5",
          nota
            ? "rounded-card border border-atencao/35 bg-atencao/10"
            : cn(
                "border border-hairline",
                enviada
                  ? "rounded-[12px_12px_3px_12px] bg-bubble-out"
                  : "rounded-[12px_12px_12px_3px] bg-elevated",
              ),
        )}
      >
        {nota && (
          <p className="mb-1 text-[10px] font-semibold tracking-[0.05em] text-atencao">
            NOTA INTERNA · SÓ A EQUIPE VÊ
          </p>
        )}
        <p className="text-[13.5px] leading-[1.45] whitespace-pre-wrap text-txt-primary">
          {mensagem.texto}
        </p>
        <p className="mt-1 text-right text-[10px] text-txt-muted">{mensagem.hora}</p>
      </div>
    </div>
  );
}

/** Estado vazio — nenhuma conversa na fila do papel (ex.: Vendedor sem fila). */
function ChatVazio() {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center gap-4 bg-deep p-8 text-center">
      <AnelOrbital tamanho={64}>
        <span className="text-[22px]">💬</span>
      </AnelOrbital>
      <div className="space-y-1.5">
        <p className="font-display text-[17px] font-medium text-txt-primary">
          Nenhuma conversa aberta
        </p>
        <p className="max-w-sm text-[13px] text-txt-muted">
          Quando chegar uma mensagem no WhatsApp da loja, ela aparece aqui na hora.
        </p>
      </div>
    </div>
  );
}
