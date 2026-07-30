"use client";

import * as React from "react";

import { ModalConfirmacaoBlock } from "@/components/modal-confirmacao-block";
import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital, AnelProgresso } from "@/components/ui/anel-orbital";
import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { Card, CardTitulo, LabelCaps } from "@/components/ui/card";
import { CardKpi } from "@/components/ui/card-kpi";
import { Campo, Input, Select, Textarea } from "@/components/ui/input";
import { ComparacaoIcones } from "./comparacao-icones";
import { Kanban, type ItemKanban } from "@/components/ui/kanban";
import { Modal } from "@/components/ui/modal";
import { Skeleton, SkeletonLinha } from "@/components/ui/skeleton";
import { Tabela, type ColunaTabela } from "@/components/ui/tabela";
import { useToast } from "@/components/ui/toast";

interface Criativo extends ItemKanban {
  titulo: string;
  tipo: "Imagem" | "Vídeo" | "Carrossel" | "Story";
}

interface Vendedor extends Record<string, unknown> {
  id: string;
  nome: string;
  vendas: number;
  conversas: number;
}

/** Coerencia de dados (docs/regras-negocio.md): vendas atribuidas da Equipe. */
const VENDEDORES: readonly Vendedor[] = [
  { id: "1", nome: "Maria", vendas: 16480, conversas: 48 },
  { id: "2", nome: "João", vendas: 12230, conversas: 39 },
  { id: "3", nome: "Ana", vendas: 10230, conversas: 31 },
];

const CRIATIVOS_INICIAIS: readonly Criativo[] = [
  { id: "c1", coluna: "producao", titulo: "Reels · Coleção Inverno", tipo: "Vídeo" },
  { id: "c2", coluna: "aguardando", titulo: "Carrossel · Lançamento", tipo: "Carrossel" },
  { id: "c3", coluna: "aguardando", titulo: "Story · Black Friday", tipo: "Story" },
  { id: "c4", coluna: "aprovado", titulo: "Feed · Vestido terracota", tipo: "Imagem" },
];

const moeda = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

export function Galeria() {
  const { toast } = useToast();
  const { nicho } = useSessao();

  const [modalAberto, setModalAberto] = React.useState(false);
  const [confirmacaoAberta, setConfirmacaoAberta] = React.useState(false);
  const [excluindo, setExcluindo] = React.useState(false);
  const [criativos, setCriativos] = React.useState<readonly Criativo[]>(CRIATIVOS_INICIAIS);

  const colunasTabela: readonly ColunaTabela<Vendedor>[] = [
    { chave: "nome", titulo: "Vendedor", ordenavel: true },
    { chave: "conversas", titulo: "Conversas", ordenavel: true, alinhamento: "direita" },
    {
      chave: "vendas",
      titulo: "Vendas",
      ordenavel: true,
      alinhamento: "direita",
      render: (v) => <span className="tabular font-semibold text-sucesso">{moeda(v.vendas)}</span>,
    },
  ];

  async function confirmarExclusao() {
    setExcluindo(true);
    await new Promise((r) => setTimeout(r, 600));
    setExcluindo(false);
    setConfirmacaoAberta(false);
    toast("Vendedor excluído e registros transferidos", "sucesso");
  }

  return (
    <div className="flex flex-col gap-6">
      <Secao titulo="Ícones · Light / Bold / Bulk">
        <ComparacaoIcones />
      </Secao>

      <Secao titulo="Botões">
        <div className="flex flex-wrap items-center gap-2.5">
          <Botao onClick={() => toast("Cobrança enviada por WhatsApp", "sucesso")}>
            Enviar cobrança
          </Botao>
          <Botao variante="secundario" onClick={() => toast("Filtro aplicado", "primario")}>
            Filtrar por campanha
          </Botao>
          <Botao variante="fantasma" onClick={() => toast("Ação cancelada", "atencao")}>
            Cancelar
          </Botao>
          <Botao variante="destrutivo" onClick={() => setConfirmacaoAberta(true)}>
            Excluir vendedor
          </Botao>
          <Botao variante="sucesso" onClick={() => toast("Criativo aprovado por João", "sucesso")}>
            ✓ Aprovar
          </Botao>
        </div>
      </Secao>

      <Secao titulo="Cards de KPI">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <CardKpi label="Leads do mês" valor="342" delta="+12% ▲" indice={0} />
          {/* Cair e BOM aqui: o delta e negativo e mesmo assim verde. */}
          <CardKpi label="Conversas em aberto" valor="23" delta="−4% ▼" indice={1} />
          <CardKpi label="Taxa de ganho" valor="31%" delta="−2% ▼" bom={false} indice={2} />
          <CardKpi label="Faturamento" valor={moeda(86320)} delta="+8% ▲" heroi indice={3} />
        </div>
      </Secao>

      <Secao titulo="Badges">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tom="informativo">Lead novo</Badge>
          <Badge tom="primario">Orçamento</Badge>
          <Badge tom="sucesso" comDot>
            Pago
          </Badge>
          <Badge tom="atencao" comDot>
            Aguardando
          </Badge>
          <Badge tom="erro" comDot>
            Atrasado
          </Badge>
          <Badge tom="neutro">Pausada</Badge>
        </div>
      </Secao>

      <Secao titulo="Tabela ordenável">
        <Tabela colunas={colunasTabela} itens={VENDEDORES} chaveDe={(v) => v.id} />
      </Secao>

      <Secao titulo="Campos">
        <div className="grid max-w-2xl gap-3.5 sm:grid-cols-2">
          <Campo label="Nome do cliente">
            <Input placeholder="Ex.: Roberto Silva" />
          </Campo>
          <Campo label="Etapa do funil">
            <Select defaultValue={nicho.etapas[0]}>
              {nicho.etapas.map((etapa) => (
                <option key={etapa} value={etapa}>
                  {etapa}
                </option>
              ))}
            </Select>
          </Campo>
          <Campo label="Valor" erro="Informe um valor maior que zero">
            <Input placeholder="R$ 0,00" defaultValue="0" />
          </Campo>
          <Campo label="Detalhe" className="sm:col-span-2">
            <Textarea placeholder={nicho.detalhePlaceholder} />
          </Campo>
        </div>
      </Secao>

      <Secao titulo="Modal e confirmação de ação crítica">
        <div className="flex flex-wrap gap-2.5">
          <Botao variante="secundario" onClick={() => setModalAberto(true)}>
            Abrir modal
          </Botao>
          <Botao variante="destrutivo" onClick={() => setConfirmacaoAberta(true)}>
            Abrir confirmação (block 3s)
          </Botao>
        </div>
      </Secao>

      <Secao titulo={`Kanban · ${nicho.funil}`}>
        <Kanban
          colunas={[
            { chave: "producao", titulo: "Em produção" },
            { chave: "aguardando", titulo: "Aguardando aprovação", destacarContador: true },
            { chave: "aprovado", titulo: "Aprovado" },
            { chave: "publicado", titulo: "Publicado" },
          ]}
          itens={criativos}
          onMover={(id, coluna) =>
            setCriativos((atuais) =>
              atuais.map((c) => (c.id === id ? { ...c, coluna } : c)),
            )
          }
          rotuloCard={(criativo) => criativo.titulo}
          mensagemCelebracao={(item) => `"${item.titulo}" foi publicado 🛰️`}
          vazio="Nenhum criativo por aqui."
          renderCard={(criativo) => (
            <div className="flex flex-col gap-2 p-3">
              <div
                className="flex h-20 items-center justify-center rounded-controle text-[11px] text-txt-faint"
                style={{ background: "linear-gradient(135deg, var(--bg-elevated), var(--bg-deep))" }}
              >
                prévia
              </div>
              <span className="text-[12.5px] font-medium text-txt-primary">{criativo.titulo}</span>
              <Badge tom={criativo.tipo === "Story" ? "atencao" : "informativo"}>
                {criativo.tipo}
              </Badge>
            </div>
          )}
        />
      </Secao>

      <Secao titulo="Anel orbital">
        <div className="flex flex-wrap items-center gap-8">
          <AnelOrbital tamanho={48}>MS</AnelOrbital>
          <AnelOrbital tamanho={40} ouro>
            1º
          </AnelOrbital>
          <AnelProgresso valor={8} total={12}>
            <span className="tabular font-display text-[18px] font-bold text-txt-primary">8</span>
            <span className="text-[10px] text-txt-muted">de 12</span>
          </AnelProgresso>
        </div>
      </Secao>

      <Secao titulo="Skeleton">
        <Card className="max-w-md">
          <SkeletonLinha />
          <SkeletonLinha />
          <Skeleton className="mt-2 h-24 w-full rounded-card" />
        </Card>
      </Secao>

      <Modal
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        titulo={nicho.documento}
        descricao="Overlay com blur, radius 16px, foco preso no painel."
        rodape={
          <>
            <Botao variante="fantasma" onClick={() => setModalAberto(false)}>
              Cancelar
            </Botao>
            <Botao
              onClick={() => {
                setModalAberto(false);
                toast("Cobrança criada e enviada por WhatsApp", "sucesso");
              }}
            >
              Criar e enviar
            </Botao>
          </>
        }
      >
        <div className="space-y-3.5">
          <Campo label="Cliente">
            <Input placeholder="Ex.: Roberto Silva" />
          </Campo>
          <Campo label="Descrição">
            <Input placeholder={nicho.detalhePlaceholder} />
          </Campo>
          <label className="flex items-center gap-2 text-[12.5px] text-txt-soft">
            <input type="checkbox" defaultChecked className="accent-[var(--primario)]" />
            Enviar lembrete de vencimento por WhatsApp
          </label>
        </div>
      </Modal>

      <ModalConfirmacaoBlock
        aberto={confirmacaoAberta}
        titulo="Excluir vendedor"
        mensagem="Maria será removida da equipe e as 48 conversas dela vão para 'Não atribuídas'. A exclusão é lógica (soft delete) e fica registrada na auditoria."
        destrutivo
        nomeParaConfirmar="Maria"
        rotuloConfirmar="Excluir vendedor"
        carregando={excluindo}
        onConfirmar={confirmarExclusao}
        onCancelar={() => setConfirmacaoAberta(false)}
      />
    </div>
  );
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <CardTitulo>{titulo}</CardTitulo>
        <div className="h-px flex-1 bg-hairline" />
        <LabelCaps>etapa 1</LabelCaps>
      </div>
      {children}
    </section>
  );
}
