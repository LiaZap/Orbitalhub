"use client";

import * as React from "react";

import { useAplicadorTema } from "@/components/providers/aplicador-tema";
import { LabelCaps } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { ACENTOS, ehHexValido, escurecerAcento, type OpcaoTema } from "@/lib/tema/paletas";
import { cn } from "@/lib/utils";

interface Resp {
  ok: boolean;
  aviso?: string;
  /** No reset: tema efetivo resultante (padrão da agência) para re-sincronizar. */
  acento?: string;
  sidebar?: string;
}

/**
 * Seletor de tema white-label do Dono (acento + fundo da sidebar). O acento pode
 * ser um preset OU uma COR LIVRE (input[type=color]). Presets/fundos gravam no
 * clique. A cor livre dá PREVIEW ao vivo no arrasto (evento `input`) e PERSISTE
 * uma vez só ao fechar o seletor (evento nativo `change`) — evita enxurrada de
 * saves. Edita a camada efetiva (a do Dono vence), então aplicar o valor editado
 * é sempre correto.
 */
export function SeletorTema({
  acentoInicial,
  sidebarInicial,
  onSalvar,
  onResetar,
}: {
  acentoInicial: string;
  sidebarInicial: string;
  onSalvar: (acento: string, sidebar: string) => Promise<Resp>;
  /** Volta ao padrão da agência (limpa o override do Dono). */
  onResetar?: () => Promise<Resp>;
}) {
  const { aplicar } = useAplicadorTema();
  const { toast } = useToast();
  const [acento, setAcento] = React.useState(acentoInicial);
  const [sidebar, setSidebar] = React.useState(sidebarInicial);
  /** Último valor CONFIRMADO no banco — alvo do rollback (o preview ao vivo muda o estado sem gravar). */
  const comprometido = React.useRef({ acento: acentoInicial, sidebar: sidebarInicial });

  const acentoLivre = ehHexValido(acento);

  async function persistir(novoAcento: string, novoSidebar: string) {
    const r = await onSalvar(novoAcento, novoSidebar);
    if (!r.ok) {
      const { acento: a, sidebar: s } = comprometido.current;
      setAcento(a);
      setSidebar(s);
      aplicar(a, s);
      toast(r.aviso ?? "Não foi possível salvar a aparência. Tente de novo.", "erro");
      return;
    }
    // O servidor pode devolver o acento normalizado (cor livre escurecida) — re-sincroniza.
    const acentoFinal = r.acento ?? novoAcento;
    if (acentoFinal !== novoAcento) {
      setAcento(acentoFinal);
      aplicar(acentoFinal, novoSidebar);
    }
    comprometido.current = { acento: acentoFinal, sidebar: novoSidebar };
    toast("Aparência atualizada", "sucesso");
  }

  /** Preset/fundo: escolha discreta → aplica e grava na hora. */
  function trocar(novoAcento: string, novoSidebar: string) {
    setAcento(novoAcento);
    setSidebar(novoSidebar);
    aplicar(novoAcento, novoSidebar);
    void persistir(novoAcento, novoSidebar);
  }

  /** Cor livre arrastando: só preview (já escurecida ao teto), sem gravar. */
  function previaAcento(hex: string) {
    const escuro = escurecerAcento(hex);
    setAcento(escuro);
    aplicar(escuro, sidebar);
  }

  /** Cor livre confirmada (fechou o seletor): escurece ao teto, aplica e grava uma vez. */
  function comprometerAcento(hex: string) {
    const escuro = escurecerAcento(hex);
    setAcento(escuro);
    aplicar(escuro, sidebar);
    void persistir(escuro, sidebar);
  }

  async function resetar() {
    if (!onResetar) return;
    const r = await onResetar();
    if (!r.ok) {
      toast(r.aviso ?? "Não foi possível voltar ao padrão.", "erro");
      return;
    }
    if (r.acento && r.sidebar) {
      setAcento(r.acento);
      setSidebar(r.sidebar);
      aplicar(r.acento, r.sidebar);
      comprometido.current = { acento: r.acento, sidebar: r.sidebar };
    }
    toast("Voltou ao padrão da agência", "primario");
  }

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Cor de acento">
        <LabelCaps className="mb-1.5 block">Cor de acento</LabelCaps>
        <div className="flex flex-wrap gap-2">
          {ACENTOS.map((o) => (
            <Swatch key={o.chave} opcao={o} ativo={acento === o.chave} redondo onClick={() => trocar(o.chave, sidebar)} />
          ))}
          <SwatchCorLivre
            valor={acentoLivre ? acento : "#2e6be6"}
            ativo={acentoLivre}
            onPreview={previaAcento}
            onCommit={comprometerAcento}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-txt-faint">
          Cores muito claras são escurecidas para o texto continuar legível. A barra lateral é
          sempre escura (padrão premium do Hub).
        </p>
      </div>

      {onResetar && (
        <button
          type="button"
          onClick={resetar}
          className="self-start text-[12px] text-txt-muted underline transition-colors hover:text-txt-primary focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2"
        >
          Voltar ao padrão da agência
        </button>
      )}
    </div>
  );
}

function chipBase(ativo: boolean): string {
  return cn(
    "flex cursor-pointer items-center gap-2 rounded-pill border px-2.5 py-1.5 text-[12px] font-medium transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
    ativo
      ? "border-primario bg-primario/12 text-txt-primary"
      : "border-borda-2 text-txt-muted hover:border-borda-4 hover:text-txt-primary",
  );
}

function Swatch({
  opcao,
  ativo,
  redondo,
  onClick,
}: {
  opcao: OpcaoTema;
  ativo: boolean;
  redondo?: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={ativo} title={opcao.label} className={chipBase(ativo)}>
      <span
        aria-hidden="true"
        className={cn("size-4 shrink-0 border border-borda-3", redondo ? "rounded-pill" : "rounded-[5px]")}
        style={{ background: opcao.swatch }}
      />
      {opcao.label}
    </button>
  );
}

/**
 * Cor livre — o chip abre o seletor NATIVO (input[type=color]). O `onChange` do
 * React nesse input dispara no evento DOM `input` (contínuo no arrasto) → uso p/
 * PREVIEW ao vivo. A GRAVAÇÃO acontece só no evento nativo `change` (fecha o
 * seletor), ouvido por ref — assim é um save só, sem spam nem corrida de rollback.
 */
function SwatchCorLivre({
  valor,
  ativo,
  onPreview,
  onCommit,
}: {
  valor: string;
  ativo: boolean;
  onPreview: (hex: string) => void;
  onCommit: (hex: string) => void;
}) {
  const ref = React.useRef<HTMLInputElement>(null);
  const commitRef = React.useRef(onCommit);
  React.useEffect(() => {
    commitRef.current = onCommit;
  });
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const aoConfirmar = () => commitRef.current(el.value);
    el.addEventListener("change", aoConfirmar);
    return () => el.removeEventListener("change", aoConfirmar);
  }, []);

  return (
    <label className={cn(chipBase(ativo), "relative")} title="Escolher uma cor personalizada">
      <span
        aria-hidden="true"
        className="size-4 shrink-0 rounded-pill border border-borda-3"
        style={{
          background: ativo
            ? valor
            : "conic-gradient(from 0deg, #e6483d, #f5b84d, #3ecf8e, #4dd6e8, #5145cd, #c0344a, #e6483d)",
        }}
      />
      {ativo ? valor.toUpperCase() : "Personalizada"}
      <input
        ref={ref}
        type="color"
        value={valor}
        aria-label="Cor de acento personalizada"
        onChange={(e) => onPreview(e.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
    </label>
  );
}
