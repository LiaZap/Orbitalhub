"use client";

import { Check, Clapperboard, Image as ImageIcon, Images, Video, type LucideIcon } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { Botao } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { temPermissao } from "@/lib/auth/permissoes";
import { CRIATIVOS, type Criativo, type TipoCriativo } from "@/lib/mocks/criativos";
import { FrameCelular } from "./frame-celular";

/** Ícone da miniatura por tipo de peça. */
const ICONE: Record<TipoCriativo, LucideIcon> = {
  Imagem: ImageIcon,
  Vídeo: Video,
  Carrossel: Images,
  Story: Clapperboard,
};

const AGUARDANDO = CRIATIVOS.filter((c) => c.coluna === "aguardando");
const contar = (coluna: Criativo["coluna"]) =>
  CRIATIVOS.filter((c) => c.coluna === coluna).length;

/**
 * Frame 2: aprovação de criativos. Botões Aprovar / Solicitar ajustes >= 44px.
 *
 * RBAC (docs/rbac.md): só o Dono APROVA — o Gestor vê as peças "sem botão
 * Aprovar" e só pode solicitar ajustes. O Vendedor não vê Criativos (o frame
 * nem é montado para ele, em PreviaMobile).
 */
export function TelaCriativos() {
  const { sessao } = useSessao();
  const { toast } = useToast();
  const podeAprovar = temPermissao(sessao, "criativos:aprovar");

  const header = (
    <div className="shrink-0 px-5 pt-[22px]">
      <div className="font-display text-[21px] font-bold text-txt-primary">Criativos</div>
      <p className="mt-0.5 text-[11.5px] text-txt-muted">
        {AGUARDANDO.length} peças aguardando sua aprovação
      </p>
      <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
        <span className="whitespace-nowrap rounded-pill bg-atencao/15 px-3 py-1.5 text-[11px] font-semibold text-atencao">
          Aguardando · {AGUARDANDO.length}
        </span>
        <span className="whitespace-nowrap rounded-pill border border-borda-2 bg-surface px-3 py-1.5 text-[11px] text-txt-muted">
          Em produção · {contar("producao")}
        </span>
        <span className="whitespace-nowrap rounded-pill border border-borda-2 bg-surface px-3 py-1.5 text-[11px] text-txt-muted">
          Aprovado · {contar("aprovado")}
        </span>
      </div>
    </div>
  );

  return (
    <FrameCelular navAtivo="criativos" header={header}>
      <div className="flex flex-col gap-3 px-[18px] pt-3.5 pb-2">
        {AGUARDANDO.map((c) => {
          const Icone = ICONE[c.tipo];
          return (
            <article key={c.id} className="overflow-hidden rounded-card border border-borda bg-surface">
              <div className="flex h-[120px] items-center justify-center bg-elevated">
                <Icone className="size-8 text-txt-soft" strokeWidth={1.5} aria-hidden="true" />
              </div>
              <div className="p-3.5">
                <h3 className="text-[13.5px] font-semibold leading-tight text-txt-primary">
                  {c.titulo}
                </h3>
                <p className="mt-1 text-[11px] text-txt-muted">
                  Prazo {c.prazo} · enviado por {c.autor}
                </p>
                <div className="mt-3 flex gap-2">
                  {podeAprovar && (
                    <Botao
                      variante="sucesso"
                      tamanho="lg"
                      className="flex-[1.4] text-[13px]"
                      onClick={() => toast(`Criativo "${c.titulo}" aprovado`, "sucesso")}
                    >
                      <Check className="size-4" strokeWidth={2} aria-hidden="true" />
                      Aprovar
                    </Botao>
                  )}
                  <button
                    type="button"
                    onClick={() => toast("Pedido de ajustes enviado à Orbital", "atencao")}
                    className="flex h-11 flex-1 items-center justify-center rounded-controle border border-atencao px-3 text-[12.5px] font-medium text-atencao transition-colors duration-150 hover:bg-atencao/10 focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2"
                  >
                    Solicitar ajustes
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </FrameCelular>
  );
}
