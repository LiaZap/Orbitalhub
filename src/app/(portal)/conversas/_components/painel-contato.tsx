"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { LabelCaps } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { CAMPANHA_DE_ORIGEM, type Conversa, type EtiquetaConversa } from "@/lib/mocks/conversas";

const TOM_ETIQUETA: Record<EtiquetaConversa, "informativo" | "primario" | "sucesso"> = {
  "Lead novo": "informativo",
  Orçamento: "primario",
  "Pós-venda": "sucesso",
};

interface PainelContatoProps {
  conversa: Conversa | null;
  anotacao: string;
  onSalvarAnotacao: (texto: string) => void;
  onAgendar: () => void;
}

/** Coluna 3 (280px): etiquetas, compras, compromissos e anotações do contato. */
export function PainelContato({
  conversa,
  anotacao,
  onSalvarAnotacao,
  onAgendar,
}: PainelContatoProps) {
  const { toast } = useToast();
  const [rascunho, setRascunho] = React.useState(anotacao);

  // Trocou de contato (ou a anotacao foi salva): o rascunho volta a espelhar a ficha.
  React.useEffect(() => {
    setRascunho(anotacao);
  }, [conversa?.id, anotacao]);

  if (!conversa) {
    return (
      <aside className="w-[280px] shrink-0 border-l border-borda p-[18px]">
        <p className="text-[12.5px] text-txt-muted">
          Abra uma conversa para ver a ficha do contato.
        </p>
      </aside>
    );
  }

  const sujo = rascunho.trim() !== anotacao.trim();

  return (
    <aside className="flex w-[280px] shrink-0 flex-col gap-[18px] overflow-y-auto border-l border-borda p-[18px]">
      <div className="flex flex-col items-center gap-2 text-center">
        <span
          aria-hidden="true"
          className="flex size-[62px] items-center justify-center rounded-pill text-[22px] font-semibold"
          style={{
            background: `color-mix(in srgb, ${conversa.cor} 15%, transparent)`,
            color: conversa.cor,
          }}
        >
          {conversa.iniciais}
        </span>
        <div>
          <p className="text-[15px] font-semibold text-txt-primary">{conversa.nome}</p>
          <p className="text-[12px] text-txt-muted">{conversa.telefone}</p>
        </div>
      </div>

      <section>
        <LabelCaps className="mb-2 block">Etiquetas</LabelCaps>
        <div className="flex flex-wrap gap-1.5">
          <Badge tom={TOM_ETIQUETA[conversa.etiqueta]}>{conversa.etiqueta}</Badge>
          <button
            type="button"
            onClick={() => toast("Em breve: etiquetas personalizadas por conta", "primario")}
            className="cursor-pointer rounded-pill border border-dashed border-borda-4 px-2.5 py-[3px] text-[11px] text-txt-muted transition-colors duration-150 ease-out hover:text-txt-primary"
          >
            + etiqueta
          </button>
        </div>
      </section>

      <section>
        <LabelCaps className="mb-2 block">Histórico de compras</LabelCaps>
        {conversa.pedidos.length > 0 ? (
          <ul className="flex flex-col gap-1.5">
            {conversa.pedidos.map((pedido) => (
              <li
                key={pedido.id}
                className="flex items-center justify-between gap-2 rounded-controle border border-borda bg-surface px-3 py-2.5"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[12.5px] font-medium text-txt-primary">
                    {pedido.id}
                  </span>
                  <span className="block truncate text-[11px] text-txt-muted">{pedido.data}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="tabular block text-[12.5px] text-txt-primary">
                    {pedido.valor}
                  </span>
                  <span className="block text-[10.5px] text-sucesso">{pedido.status}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[12px] leading-relaxed text-txt-muted">
            Nenhuma compra ainda · contato veio da campanha{" "}
            <b className="font-medium text-txt-primary">{CAMPANHA_DE_ORIGEM}</b>.
          </p>
        )}
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between gap-2">
          <LabelCaps>Compromissos</LabelCaps>
          <button
            type="button"
            onClick={onAgendar}
            className="cursor-pointer text-[11.5px] text-primario transition-colors duration-150 ease-out hover:text-ciano"
          >
            + Agendar
          </button>
        </div>

        {conversa.compromisso ? (
          <div className="flex items-center gap-2.5 rounded-controle border border-borda bg-surface px-3 py-2.5">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-pill bg-ciano" />
            <p className="text-[12px] leading-snug text-txt-soft">{conversa.compromisso}</p>
          </div>
        ) : (
          <p className="text-[12px] text-txt-muted">Nenhum compromisso agendado.</p>
        )}
      </section>

      <section>
        <LabelCaps className="mb-2 block" id="rotulo-anotacao">
          Anotações
        </LabelCaps>
        <Textarea
          aria-labelledby="rotulo-anotacao"
          value={rascunho}
          onChange={(e) => setRascunho(e.target.value)}
          placeholder="Escreva uma anotação sobre este contato…"
          className="min-h-[70px] bg-surface text-[12.5px]"
        />
        {sujo && (
          <Botao
            variante="secundario"
            tamanho="sm"
            className="mt-2 w-full"
            onClick={() => onSalvarAnotacao(rascunho.trim())}
          >
            Salvar anotação
          </Botao>
        )}
      </section>
    </aside>
  );
}
