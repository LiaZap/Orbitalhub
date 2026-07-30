"use client";

import * as React from "react";

import { Botao } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  ACOES_EDITAVEIS,
  matrizDoPapel,
  MODULOS_EDITAVEIS,
  PAPEL_DO_LABEL,
  PRESETS_DE_PAPEL,
  ROTULO_ACAO,
  ROTULO_MODULO,
  type AcaoEditavel,
  type MatrizEditor,
  type ModuloEditavel,
  type UsuarioConta,
} from "@/lib/mocks/configuracoes";
import { cn } from "@/lib/utils";

export interface EditorPapelProps {
  aberto: boolean;
  usuario: UsuarioConta;
  onFechar: () => void;
  /** A tela registra a mudanca no log de auditoria e dispara o toast. */
  aoSalvar: (matriz: MatrizEditor) => void;
}

const GRADE = "grid grid-cols-[1.6fr_repeat(4,1fr)] items-center gap-1.5";

/** Interruptor de permissao. Sem sombra: o botao e a pista, o span e o pino. */
function Interruptor({
  ligado,
  rotulo,
  onClick,
}: {
  ligado: boolean;
  rotulo: string;
  onClick: () => void;
}) {
  return (
    <span className="flex justify-center">
      <button
        type="button"
        role="switch"
        aria-checked={ligado}
        aria-label={rotulo}
        title={rotulo}
        onClick={onClick}
        className={cn(
          "relative h-[18px] w-[30px] cursor-pointer rounded-pill border",
          "transition-colors duration-150 ease-out",
          "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
          ligado ? "border-primario bg-primario" : "border-borda-4 bg-transparent",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-[2px] size-3 rounded-pill transition-all duration-150 ease-out",
            ligado ? "left-[14px] bg-sobre-solido" : "left-[2px] bg-txt-faint",
          )}
        />
      </button>
    </span>
  );
}

/**
 * Editor de papel — matriz Ver/Criar/Editar/Excluir x 8 modulos + presets.
 *
 * A matriz REAL do sistema vive em src/lib/auth/permissoes.ts: os presets aqui
 * sao recorte dela (matrizDoPapel), nunca uma copia inventada. Trocar o preset
 * "Gestor" mostra exatamente o que um Gestor pode fazer no Hub.
 */
export function EditorPapel({ aberto, usuario, onFechar, aoSalvar }: EditorPapelProps) {
  // Reabrir mostra o que foi salvo (`permissoes`); so quem nunca foi ajustado
  // a mao comeca no preset do papel-base.
  const [matriz, setMatriz] = React.useState<MatrizEditor>(
    () => usuario.permissoes ?? matrizDoPapel(PAPEL_DO_LABEL[usuario.papel]),
  );

  function alternar(modulo: ModuloEditavel, acao: AcaoEditavel) {
    setMatriz((atual) => ({
      ...atual,
      [modulo]: { ...atual[modulo], [acao]: !atual[modulo][acao] },
    }));
  }

  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo={`Permissões · ${usuario.nome}`}
      descricao="Comece por um preset e ajuste módulo a módulo."
      className="max-h-[90vh] max-w-[560px] overflow-y-auto"
      rodape={
        <>
          <Botao variante="fantasma" onClick={onFechar}>
            Cancelar
          </Botao>
          <Botao onClick={() => aoSalvar(matriz)}>Salvar permissões</Botao>
        </>
      }
    >
      <div className="mb-4 flex flex-wrap gap-1.5">
        {/* "Preset: Dono" só para o próprio Dono — não oferecer promover ninguém a
            Dono pela UI (o servidor também barra: não-Dono nunca vira "Dono"). */}
        {PRESETS_DE_PAPEL.filter((p) => p.label !== "Dono" || usuario.papel === "Dono").map((preset) => (
          <button
            key={preset.papel}
            type="button"
            onClick={() => setMatriz(matrizDoPapel(preset.papel))}
            className={cn(
              "cursor-pointer rounded-pill border border-borda-2 px-3 py-1.5",
              "text-[12px] font-medium text-txt-muted transition-colors duration-150 ease-out",
              "hover:border-borda-4 hover:text-txt-primary",
              "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
            )}
          >
            Preset: {preset.label}
          </button>
        ))}
      </div>

      <div
        className={cn(
          GRADE,
          "px-3 py-2 text-[10.5px] font-medium uppercase tracking-[0.05em] text-txt-muted",
        )}
      >
        <span>Módulo</span>
        {ACOES_EDITAVEIS.map((acao) => (
          <span key={acao} className="text-center">
            {ROTULO_ACAO[acao]}
          </span>
        ))}
      </div>

      {MODULOS_EDITAVEIS.map((modulo) => (
        <div
          key={modulo}
          className={cn(
            GRADE,
            "rounded-controle px-3 py-2.5 transition-colors duration-150 hover:bg-hairline-faint",
          )}
        >
          <span className="text-[13px] text-txt-primary">{ROTULO_MODULO[modulo]}</span>

          {ACOES_EDITAVEIS.map((acao) => {
            const ligado = matriz[modulo][acao];
            return (
              <Interruptor
                key={acao}
                ligado={ligado}
                rotulo={`${ROTULO_ACAO[acao]} em ${ROTULO_MODULO[modulo]} · ${
                  ligado ? "permitido" : "bloqueado"
                }`}
                onClick={() => alternar(modulo, acao)}
              />
            );
          })}
        </div>
      ))}

      <p className="mt-3 text-[11.5px] leading-snug text-txt-muted">
        Toda mudança de permissão entra no log de auditoria com quem alterou e quando.
      </p>
    </Modal>
  );
}
