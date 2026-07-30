"use client";

import * as React from "react";

import { ModalConfirmacaoBlock } from "@/components/modal-confirmacao-block";
import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { Tabela, type ColunaTabela } from "@/components/ui/tabela";
import { useToast } from "@/components/ui/toast";
import {
  blingMock,
  moeda,
  notasAguardando,
  NOTAS_CANCELADAS_NO_MES,
  NOTAS_EMITIDAS_NO_MES,
  TOM_CANAL,
  TOM_STATUS_NOTA,
  type CanalVenda,
  type NotaFiscal,
  type StatusNota,
} from "@/lib/mocks/financeiro";

/** A Tabela e generica sobre um objeto indexavel — por isso o alias de tipo. */
type LinhaNota = {
  numero: string;
  pedido: string;
  cliente: string;
  canal: CanalVenda;
  valor: number;
  status: StatusNota;
};

export interface AbaNotasFiscaisProps {
  notas: readonly NotaFiscal[];
  /** Persiste a emissão (Aguardando → Emitida) no servidor. `true` = deu certo. */
  onEmitir: (numeros: readonly string[]) => Promise<boolean>;
}

/**
 * Notas fiscais — emissao via Bling (service MOCKADO, mesma assinatura da real).
 *
 * Emitir NF-e e IRREVERSIVEL: passa pelo ModalConfirmacaoBlock (block de 3s, sem
 * ESC nem clique fora), como manda docs/components.md para acao critica.
 */
export function AbaNotasFiscais({ notas, onEmitir }: AbaNotasFiscaisProps) {
  const { toast } = useToast();

  const [confirmando, setConfirmando] = React.useState(false);
  const [emitindo, setEmitindo] = React.useState(false);

  const pendentes = notasAguardando(notas);

  const colunas: readonly ColunaTabela<LinhaNota>[] = [
    {
      chave: "numero",
      titulo: "NF-e",
      ordenavel: true,
      render: (n) => (
        <span className="tabular font-semibold text-txt-primary">{n.numero}</span>
      ),
    },
    {
      chave: "pedido",
      titulo: "Pedido",
      render: (n) => <span className="tabular text-txt-muted">{n.pedido}</span>,
    },
    { chave: "cliente", titulo: "Cliente", ordenavel: true },
    {
      chave: "canal",
      titulo: "Canal",
      render: (n) => <Badge tom={TOM_CANAL[n.canal]}>{n.canal}</Badge>,
    },
    {
      chave: "valor",
      titulo: "Valor",
      ordenavel: true,
      alinhamento: "direita",
      render: (n) => <span className="tabular">{moeda(n.valor)}</span>,
    },
    {
      chave: "status",
      titulo: "Status",
      ordenavel: true,
      render: (n) => <Badge tom={TOM_STATUS_NOTA[n.status]}>{n.status}</Badge>,
    },
  ];

  async function emitir() {
    const numeros = pendentes.map((n) => n.numero);
    setEmitindo(true);
    try {
      await blingMock.emitir(numeros); // stub externo (integração Bling adiada)
      const ok = await onEmitir(numeros); // persiste a virada de status no servidor
      if (!ok) return; // o pai já avisou o erro
      setConfirmando(false);
      toast(
        `${pendentes.length} ${pendentes.length === 1 ? "nota enviada" : "notas enviadas"} para emissão no Bling · status atualizado`,
        "sucesso",
      );
    } catch {
      toast("O Bling não respondeu. Nenhuma nota foi emitida — tente de novo.", "erro");
    } finally {
      setEmitindo(false);
    }
  }

  const linhas: LinhaNota[] = notas.map((n) => ({ ...n }));

  return (
    <div>
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-4 text-[12.5px] text-txt-muted">
          <span>
            Emitidas no mês:{" "}
            <b className="font-semibold text-txt-primary">{NOTAS_EMITIDAS_NO_MES}</b>
          </span>
          <span>
            Aguardando:{" "}
            <b className="font-semibold text-atencao">{pendentes.length}</b>
          </span>
          <span>
            Canceladas:{" "}
            <b className="font-semibold text-txt-primary">{NOTAS_CANCELADAS_NO_MES}</b>
          </span>
        </div>

        {pendentes.length > 0 ? (
          <Botao onClick={() => setConfirmando(true)}>Emitir pendentes no Bling</Botao>
        ) : (
          <p className="text-[12.5px] text-txt-muted">
            Tudo em dia: nenhuma nota esperando emissão 🛰️
          </p>
        )}
      </div>

      <Tabela<LinhaNota>
        colunas={colunas}
        itens={linhas}
        chaveDe={(n) => n.numero}
        vazio="Nenhuma nota fiscal neste período."
        className="motion-safe:animate-rise"
      />

      <ModalConfirmacaoBlock
        aberto={confirmando}
        titulo="Emitir notas no Bling"
        mensagem={`${pendentes.length} ${
          pendentes.length === 1 ? "nota vai ser emitida" : "notas vão ser emitidas"
        } no Bling e enviadas ao cliente. Nota fiscal emitida não volta atrás: para desfazer, só cancelando junto à Receita.`}
        rotuloConfirmar="Emitir agora"
        carregando={emitindo}
        onConfirmar={emitir}
        onCancelar={() => setConfirmando(false)}
      />
    </div>
  );
}
