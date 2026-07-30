"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

import { useAplicadorTema } from "@/components/providers/aplicador-tema";
import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital } from "@/components/ui/anel-orbital";
import {
  GRUPOS_CENTRAL,
  GRUPOS_PORTAL,
  RODAPE_CENTRAL,
  RODAPE_PORTAL,
  type ItemNav,
} from "@/components/shell/navegacao";
import { modulosVisiveis, usaCentralOrbital } from "@/lib/auth/permissoes";
import { CRIATIVOS_AGUARDANDO } from "@/lib/mocks/contas";
import { cn } from "@/lib/utils";

/**
 * Sidebar fixa 236px, colapsavel para 64px. ESCURA nos dois temas (barra escura
 * + conteudo claro, visual premium) — usa tokens `--sidebar-*` proprios. A nav e
 * AGRUPADA por seção (grupo sem item visivel some junto com o rotulo).
 *
 * RBAC: itens vem de `modulosVisiveis(papel)` — modulo sem permissao NAO EXISTE
 * aqui (regra: ocultar, nunca desabilitar).
 */
export function Sidebar({
  colapsada,
  onAlternar,
}: {
  colapsada: boolean;
  onAlternar: () => void;
}) {
  const { sessao, papel, nicho } = useSessao();
  const { logo } = useAplicadorTema();
  const pathname = usePathname();

  const central = usaCentralOrbital(papel);
  const permitidos = React.useMemo(() => new Set(modulosVisiveis(papel)), [papel]);

  const grupos = React.useMemo(() => {
    const fonte = central ? GRUPOS_CENTRAL : GRUPOS_PORTAL;
    return fonte
      .map((g) => ({ label: g.label, itens: g.itens.filter((i) => permitidos.has(i.modulo)) }))
      .filter((g) => g.itens.length > 0);
  }, [central, permitidos]);

  const rodape = React.useMemo(
    () => (central ? RODAPE_CENTRAL : RODAPE_PORTAL).filter((i) => permitidos.has(i.modulo)),
    [central, permitidos],
  );

  /** O modulo de cobranca muda de nome conforme o nicho do tenant. */
  function rotulo(item: ItemNav): string {
    return item.modulo === "cobrancas" ? nicho.cobrancaNav : item.label;
  }

  function ativo(href: string): boolean {
    return href === "/central" || href === "/painel" ? pathname === href : pathname.startsWith(href);
  }

  function Item({ item }: { item: ItemNav }) {
    const Icone = item.icone;
    const estaAtivo = ativo(item.href);
    const label = rotulo(item);
    const mostrarBadge = item.modulo === "criativos" && CRIATIVOS_AGUARDANDO > 0;

    return (
      <Link
        href={item.href}
        title={colapsada ? label : undefined}
        aria-current={estaAtivo ? "page" : undefined}
        className={cn(
          "relative flex items-center gap-[11px] rounded-lg px-3 py-2 text-[13px] whitespace-nowrap",
          "transition-colors duration-150 ease-out",
          "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
          estaAtivo
            ? "bg-sidebar-item-active font-semibold text-sidebar-fg"
            : "text-sidebar-fg-muted hover:bg-sidebar-item-hover hover:text-sidebar-fg",
        )}
      >
        {estaAtivo && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-sidebar-fg"
          />
        )}
        <Icone className="size-[19px] shrink-0" weight={estaAtivo ? "fill" : "duotone"} aria-hidden="true" />
        {!colapsada && <span className="truncate">{label}</span>}

        {mostrarBadge &&
          (colapsada ? (
            <span
              className="absolute top-1.5 right-1.5 size-2 rounded-pill bg-atencao"
              aria-label={`${CRIATIVOS_AGUARDANDO} aguardando aprovação`}
            />
          ) : (
            <span className="ml-auto rounded-pill bg-atencao/20 px-1.5 py-px text-[11px] font-semibold text-atencao">
              {CRIATIVOS_AGUARDANDO}
            </span>
          ))}
      </Link>
    );
  }

  return (
    <aside
      className={cn(
        "flex shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar-bg text-sidebar-fg",
        "transition-[width] duration-200 ease-out",
        colapsada ? "w-16" : "w-[236px]",
      )}
    >
      {/* Marca do CLIENTE (white-label): logo enviada, ou o anel + monograma */}
      <div className="flex items-center gap-3 px-4 pt-5 pb-4">
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- data URI base64
          <img
            src={logo}
            alt={sessao.conta.nome}
            className="size-10 shrink-0 rounded-[10px] bg-logo-fundo object-contain p-0.5"
          />
        ) : (
          <AnelOrbital tamanho={40}>{sessao.conta.monograma}</AnelOrbital>
        )}
        {!colapsada && (
          <div className="min-w-0">
            <div className="truncate font-display text-[15px] font-bold text-sidebar-fg">
              {sessao.conta.nome}
            </div>
            <div className="truncate text-[11px] text-sidebar-fg-muted">{sessao.conta.segmento}</div>
          </div>
        )}
      </div>

      <nav
        className="nav-scroll flex flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto px-2.5 py-3"
        aria-label={central ? "Orbital HQ" : "Módulos"}
      >
        {grupos.map((grupo, i) => (
          <div key={grupo.label ?? `grupo-${i}`} className="flex flex-col gap-0.5">
            {grupo.label && !colapsada && (
              <p className="mb-1 px-3 text-[10px] font-semibold tracking-[0.14em] text-sidebar-label uppercase">
                {grupo.label}
              </p>
            )}
            {grupo.itens.map((item) => (
              <Item key={item.modulo} item={item} />
            ))}
          </div>
        ))}
      </nav>

      {rodape.length > 0 && (
        <div className="flex flex-col gap-0.5 border-t border-sidebar-border px-2.5 py-2">
          {rodape.map((item) => (
            <Item key={item.modulo} item={item} />
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 border-t border-sidebar-border px-4 py-3">
        <button
          type="button"
          onClick={onAlternar}
          title={colapsada ? "Expandir menu" : "Recolher menu"}
          aria-label={colapsada ? "Expandir menu" : "Recolher menu"}
          aria-expanded={!colapsada}
          className={cn(
            "flex size-[26px] shrink-0 cursor-pointer items-center justify-center rounded-controle",
            "border border-sidebar-border text-sidebar-fg-muted transition-colors duration-150",
            "hover:bg-sidebar-item-hover hover:text-sidebar-fg",
          )}
        >
          {colapsada ? (
            <CaretRight className="size-3.5" weight="bold" />
          ) : (
            <CaretLeft className="size-3.5" weight="bold" />
          )}
        </button>

        {!colapsada && (
          <div className="flex items-center gap-1.5 text-[10.5px] whitespace-nowrap text-sidebar-fg-muted">
            Powered by
            {/* Sidebar e SEMPRE escura -> a marca clara serve nos dois temas. */}
            <Image
              src="/marca/orbital-mark-light.png"
              alt=""
              width={14}
              height={14}
              className="h-3.5 w-auto opacity-80"
            />
            <span className="font-display text-[11px] font-bold text-sidebar-fg opacity-80">ORBITAL</span>
          </div>
        )}
      </div>
    </aside>
  );
}
