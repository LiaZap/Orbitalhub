"use client";

import * as React from "react";
import { Pencil, Trash2, UserPlus } from "lucide-react";

import { ModalConfirmacaoBlock } from "@/components/modal-confirmacao-block";
import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { Card, LabelCaps } from "@/components/ui/card";
import { Tabela, type ColunaTabela } from "@/components/ui/tabela";
import { useToast } from "@/components/ui/toast";
import {
  convidarUsuarioAction,
  excluirUsuarioAction,
  salvarPermissoesAction,
} from "@/lib/actions/configuracoes";
import {
  destinosDeTransferencia,
  podeExcluir,
  primeiroNome,
  TOM_PAPEL,
  TOM_STATUS_USUARIO,
  type MatrizEditor,
  type NovoConvite,
  type RegistroAuditoria,
  type UsuarioConta,
} from "@/lib/mocks/configuracoes";
import { EditorPapel } from "./editor-papel";
import { ModalConvite } from "./modal-convite";
import { ModalTransferencia } from "./modal-transferencia";

export interface AbaUsuariosProps {
  usuariosIniciais: readonly UsuarioConta[];
  auditoriaInicial: readonly RegistroAuditoria[];
}

/**
 * Usuarios & Permissoes.
 *
 * Exclusao de usuario e a acao mais perigosa da tela: acontece em DOIS passos —
 * primeiro escolher para quem vao as conversas e os compromissos, depois o
 * <ModalConfirmacaoBlock destrutivo> (block de 3s + digitar o nome). Nenhuma
 * mudanca de permissao sai sem entrar no log de auditoria.
 */
export function AbaUsuarios({ usuariosIniciais, auditoriaInicial }: AbaUsuariosProps) {
  const { toast } = useToast();

  const [usuarios, setUsuarios] = React.useState<readonly UsuarioConta[]>(usuariosIniciais);
  const [auditoria, setAuditoria] =
    React.useState<readonly RegistroAuditoria[]>(auditoriaInicial);

  const [convidando, setConvidando] = React.useState(false);
  const [editando, setEditando] = React.useState<UsuarioConta | null>(null);
  /** Passo 1 da exclusao: para quem transferir os registros. */
  const [excluindo, setExcluindo] = React.useState<UsuarioConta | null>(null);
  const [destino, setDestino] = React.useState<UsuarioConta | null>(null);

  function registrar(entrada: RegistroAuditoria) {
    setAuditoria((atuais) => [entrada, ...atuais]);
  }

  async function convidar(convite: NovoConvite) {
    const r = await convidarUsuarioAction(convite);
    if (!r.ok || !r.usuario || !r.registro) {
      toast(r.aviso ?? "Não foi possível enviar o convite. Tente de novo.", "erro");
      return;
    }
    setUsuarios((atuais) => [...atuais, r.usuario!]);
    registrar(r.registro);
    setConvidando(false);
    toast(`Convite enviado para ${r.usuario.nome} · acesso de ${r.usuario.papel}`, "sucesso");
  }

  /**
   * A matriz salva PASSA A VALER: o Badge da tabela vira "Personalizado" quando
   * o Dono ajusta a mao (e volta a Gestor/Vendedor se a matriz coincidir de novo
   * com o preset). O Dono continua Dono — e o unico que aprova criativos e o
   * unico que nao pode ser excluido; rebaixa-lo deixaria a conta orfa.
   * O papel efetivo e computado no SERVIDOR (nunca confia no rotulo do cliente).
   */
  async function salvarPermissoes(usuario: UsuarioConta, matriz: MatrizEditor) {
    const r = await salvarPermissoesAction(usuario.id, matriz);
    if (!r.ok || !r.papel || !r.registro) {
      toast(r.aviso ?? "Não foi possível salvar as permissões. Tente de novo.", "erro");
      return;
    }
    const papel = r.papel;
    setUsuarios((atuais) =>
      atuais.map((u) => (u.id === usuario.id ? { ...u, papel, permissoes: matriz } : u)),
    );
    registrar(r.registro);
    setEditando(null);
    toast(`Permissões de ${usuario.nome} salvas · acesso de ${papel}`, "sucesso");
  }

  /** Passo 1 -> passo 2: guarda o destino e abre a confirmacao destrutiva. */
  function irParaConfirmacao(paraQuem: UsuarioConta) {
    setDestino(paraQuem);
  }

  async function excluir() {
    if (!excluindo || !destino) return;
    const alvo = excluindo;
    const paraQuem = destino;

    const r = await excluirUsuarioAction(alvo.id, paraQuem.id);
    if (!r.ok || !r.registro) {
      toast(r.aviso ?? "Não foi possível excluir o usuário. Tente de novo.", "erro");
      return;
    }
    setUsuarios((atuais) => atuais.filter((u) => u.id !== alvo.id));
    registrar(r.registro);
    setExcluindo(null);
    setDestino(null);
    toast(
      `${alvo.nome} excluído · conversas e compromissos com ${primeiroNome(paraQuem.nome)}`,
      "atencao",
    );
  }

  function cancelarExclusao() {
    setExcluindo(null);
    setDestino(null);
  }

  const colunas: readonly ColunaTabela<UsuarioConta>[] = [
    {
      chave: "nome",
      titulo: "Nome",
      ordenavel: true,
      render: (u) => (
        <span className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-[30px] shrink-0 items-center justify-center rounded-pill text-[11px] font-semibold"
            style={{
              background: `color-mix(in srgb, ${u.cor} 15%, transparent)`,
              color: u.cor,
            }}
          >
            {u.iniciais}
          </span>
          <span className="truncate font-semibold text-txt-primary">{u.nome}</span>
        </span>
      ),
    },
    {
      chave: "email",
      titulo: "E-mail",
      render: (u) => <span className="truncate text-txt-muted">{u.email}</span>,
    },
    {
      chave: "papel",
      titulo: "Papel",
      ordenavel: true,
      render: (u) => <Badge tom={TOM_PAPEL[u.papel]}>{u.papel}</Badge>,
    },
    {
      chave: "status",
      titulo: "Status",
      ordenavel: true,
      render: (u) => (
        <Badge tom={TOM_STATUS_USUARIO[u.status]} comDot>
          {u.status}
        </Badge>
      ),
    },
    {
      chave: "ultimoAcesso",
      titulo: "Último acesso",
      render: (u) => <span className="tabular text-txt-muted">{u.ultimoAcesso}</span>,
    },
    {
      chave: "id",
      titulo: "Ações",
      alinhamento: "direita",
      render: (u) => (
        <span className="flex justify-end gap-1">
          <Botao
            variante="fantasma"
            tamanho="icone"
            aria-label={`Editar papel e permissões de ${u.nome}`}
            title="Editar papel e permissões"
            onClick={() => setEditando(u)}
          >
            <Pencil strokeWidth={1.5} aria-hidden="true" />
          </Botao>

          {podeExcluir(u) && (
            <Botao
              variante="fantasma"
              tamanho="icone"
              aria-label={`Excluir ${u.nome}`}
              title="Excluir usuário"
              className="hover:text-erro"
              onClick={() => setExcluindo(u)}
            >
              <Trash2 strokeWidth={1.5} aria-hidden="true" />
            </Botao>
          )}
        </span>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex justify-end">
        <Botao onClick={() => setConvidando(true)}>
          <UserPlus strokeWidth={1.5} aria-hidden="true" />
          Adicionar usuário
        </Botao>
      </div>

      <Tabela
        colunas={colunas}
        itens={usuarios}
        chaveDe={(u) => u.id}
        vazio="Ninguém nesta conta ainda. Convide seu time para começar."
      />

      <Card className="px-5 py-4">
        <LabelCaps className="mb-2.5 block">LOG DE AUDITORIA</LabelCaps>
        {auditoria.length === 0 ? (
          <p className="text-[12.5px] text-txt-soft">Nenhuma alteração registrada ainda.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {auditoria.map((linha) => (
              <li key={linha.id} className="text-[12.5px] text-txt-soft">
                {linha.prefixo} <b className="font-semibold text-txt-primary">{linha.alvo}</b>{" "}
                {linha.sufixo} · {linha.quando}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {convidando && (
        <ModalConvite aberto onFechar={() => setConvidando(false)} aoConvidar={convidar} />
      )}

      {editando && (
        <EditorPapel
          aberto
          usuario={editando}
          onFechar={() => setEditando(null)}
          aoSalvar={(matriz) => salvarPermissoes(editando, matriz)}
        />
      )}

      {/* Passo 1 da exclusao: para quem vao os registros do usuario. */}
      {excluindo && !destino && (
        <ModalTransferencia
          aberto
          usuario={excluindo}
          destinos={destinosDeTransferencia(usuarios, excluindo.id)}
          onFechar={cancelarExclusao}
          aoEscolher={irParaConfirmacao}
        />
      )}

      {/* Passo 2: block de 3s + digitar o nome (o tipo obriga nomeParaConfirmar). */}
      {excluindo && destino && (
        <ModalConfirmacaoBlock
          aberto
          destrutivo
          nomeParaConfirmar={primeiroNome(excluindo.nome)}
          titulo={`Excluir ${excluindo.nome}?`}
          mensagem={`Essa ação é permanente. As conversas e os compromissos de ${primeiroNome(
            excluindo.nome,
          )} passam para ${destino.nome}, que continua respondendo por eles.`}
          rotuloConfirmar="Excluir usuário"
          onConfirmar={excluir}
          onCancelar={cancelarExclusao}
        />
      )}
    </div>
  );
}
