"use client";

import { MessageSquareDashed, Search } from "lucide-react";
import { FacebookLogo, InstagramLogo, WhatsappLogo, type Icon } from "@phosphor-icons/react";

import { Badge } from "@/components/ui/badge";
import { campoBase } from "@/components/ui/input";
import type { Papel } from "@/lib/auth/permissoes";
import {
  filtrosDoPapel,
  type CanalConversa,
  type Conversa,
  type EtiquetaConversa,
  type FiltroConversa,
} from "@/lib/mocks/conversas";
import { cn } from "@/lib/utils";

/** Inbox multicanal: cada canal tem logo + cor (token, sem hex). */
const CANAL_INFO: Record<CanalConversa, { nome: string; Icone: Icon; cor: string; bg: string }> = {
  whatsapp: { nome: "WhatsApp", Icone: WhatsappLogo, cor: "text-sucesso", bg: "bg-sucesso/12" },
  instagram: { nome: "Instagram", Icone: InstagramLogo, cor: "text-erro", bg: "bg-erro/12" },
  facebook: { nome: "Facebook", Icone: FacebookLogo, cor: "text-primario", bg: "bg-primario/12" },
};

function ChipCanal({ canal }: { canal: CanalConversa }) {
  const info = CANAL_INFO[canal];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill px-1.5 py-[2px] text-[10px] font-medium",
        info.bg,
        info.cor,
      )}
    >
      <info.Icone weight="fill" className="size-3" aria-hidden="true" />
      {info.nome}
    </span>
  );
}

/** Etiquetas: Lead novo = ciano · Orçamento = azul · Pós-venda = verde. */
const TOM_ETIQUETA: Record<EtiquetaConversa, "informativo" | "primario" | "sucesso"> = {
  "Lead novo": "informativo",
  Orçamento: "primario",
  "Pós-venda": "sucesso",
};

interface ListaConversasProps {
  conversas: readonly Conversa[];
  selecionadaId: string | null;
  filtro: FiltroConversa;
  papel: Papel;
  busca: string;
  onBuscar: (termo: string) => void;
  onFiltrar: (filtro: FiltroConversa) => void;
  onAbrir: (id: string) => void;
  onVerConexao: () => void;
}

/** Coluna 1 (300px): status da conexao, busca, filtros e fila de conversas. */
export function ListaConversas({
  conversas,
  selecionadaId,
  filtro,
  papel,
  busca,
  onBuscar,
  onFiltrar,
  onAbrir,
  onVerConexao,
}: ListaConversasProps) {
  return (
    <div className="flex w-[300px] min-h-0 shrink-0 flex-col border-r border-borda">
      <div className="px-4 pt-[18px] pb-3">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-display text-[20px] font-bold text-txt-primary">Conversas</h1>

          <button
            type="button"
            onClick={onVerConexao}
            title="Ver status da conexão"
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-pill border-0 bg-sucesso/10 px-2.5 py-[3px]",
              "text-[11px] text-sucesso transition-colors duration-150 ease-out hover:bg-sucesso/20",
            )}
          >
            <span className="size-[7px] rounded-pill bg-sucesso" />
            WhatsApp conectado
          </button>
        </div>

        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-txt-muted"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Buscar conversa pelo nome do contato"
            placeholder="Buscar conversa…"
            value={busca}
            onChange={(e) => onBuscar(e.target.value)}
            className={cn(campoBase, "h-9 bg-surface pl-9 text-[12.5px]")}
          />
        </div>

        <div className="mt-2.5 flex gap-1.5">
          {filtrosDoPapel(papel).map((opcao) => (
            <button
              key={opcao.chave}
              type="button"
              onClick={() => onFiltrar(opcao.chave)}
              aria-pressed={filtro === opcao.chave}
              className={cn(
                "cursor-pointer rounded-pill border px-3 py-[5px] text-[11.5px] font-medium whitespace-nowrap",
                "transition-colors duration-150 ease-out",
                filtro === opcao.chave
                  ? "border-primario/50 bg-primario/18 text-violet-soft"
                  : "border-borda bg-surface text-txt-muted hover:text-txt-primary",
              )}
            >
              {opcao.rotulo}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {conversas.length === 0 ? (
          <ListaVazia busca={busca.trim()} />
        ) : (
          conversas.map((conversa) => (
            <ItemConversa
              key={conversa.id}
              conversa={conversa}
              selecionada={conversa.id === selecionadaId}
              onAbrir={() => onAbrir(conversa.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function ItemConversa({
  conversa,
  selecionada,
  onAbrir,
}: {
  conversa: Conversa;
  selecionada: boolean;
  onAbrir: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onAbrir}
      aria-current={selecionada ? "true" : undefined}
      className={cn(
        "mt-0.5 flex w-full cursor-pointer gap-2.5 rounded-[10px] border p-2.5 text-left",
        "transition-colors duration-150 ease-out",
        selecionada
          ? "border-primario/35 bg-elevated"
          : "border-transparent bg-transparent hover:bg-elevated",
      )}
    >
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

      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-1.5">
          <span className="truncate text-[13px] font-semibold text-txt-primary">
            {conversa.nome}
          </span>
          <span className="shrink-0 text-[10.5px] text-txt-muted">{conversa.hora}</span>
        </span>

        <span className="mt-0.5 flex items-center gap-1.5">
          <span className="flex-1 truncate text-[12px] text-txt-muted">{conversa.previa}</span>
          {conversa.naoLidas > 0 && (
            <span
              className={cn(
                "flex h-[17px] min-w-[17px] shrink-0 items-center justify-center rounded-pill px-1",
                "bg-primario text-[10px] font-semibold text-sobre-solido",
              )}
            >
              {conversa.naoLidas}
              <span className="sr-only"> mensagens não lidas</span>
            </span>
          )}
        </span>

        <span className="mt-1.5 flex items-center gap-1.5">
          <ChipCanal canal={conversa.canal} />
          <Badge tom={TOM_ETIQUETA[conversa.etiqueta]} className="px-2 py-[2px] text-[10.5px]">
            {conversa.etiqueta}
          </Badge>
          {conversa.atribuidaA && (
            <span className="truncate text-[10.5px] text-txt-muted">
              · {conversa.atribuidaA.split(" ")[0]}
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

/**
 * Estado vazio — a copy muda com a CAUSA: buscar "xyz" e nao achar ninguem nao e
 * "fila zerada". Sem anel orbital aqui de proposito: o gradiente de marca aparece
 * no maximo UMA vez por tela, e ele ja e o estado vazio do chat (design-system.md).
 */
function ListaVazia({ busca }: { busca: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      <MessageSquareDashed className="size-7 text-txt-faint" strokeWidth={1.5} aria-hidden="true" />
      {busca === "" ? (
        <p className="text-[12.5px] leading-relaxed text-txt-muted">
          Nenhuma conversa por aqui.
          <br />
          Fila zerada — sinal de time rápido.
        </p>
      ) : (
        <p className="text-[12.5px] leading-relaxed text-txt-muted">
          Ninguém encontrado com <b className="font-medium text-txt-primary">{busca}</b>.
          <br />
          Tente outro nome.
        </p>
      )}
    </div>
  );
}
