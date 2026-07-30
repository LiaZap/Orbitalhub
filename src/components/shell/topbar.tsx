"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bell, Buildings, CaretDown, Check, MagnifyingGlass, Moon, Sun } from "@phosphor-icons/react";

import { useEmpresa, TODAS_EMPRESAS, type EmpresaResumo } from "@/components/providers/empresa-provider";
import { useSessao } from "@/components/providers/sessao-provider";
import { useTema } from "@/components/providers/tema-provider";
import { useToast } from "@/components/ui/toast";
import { signOut } from "@/lib/auth-client";
import { podeTrocarDeConta } from "@/lib/auth/permissoes";
import { cn } from "@/lib/utils";

const botaoIcone = cn(
  "flex size-[34px] shrink-0 cursor-pointer items-center justify-center rounded-controle",
  "border border-borda-2 text-txt-muted transition-colors duration-150",
  "hover:border-borda-4 hover:text-txt-primary",
  "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
);

/** Avatar quadradinho da empresa (inicial tingida na cor dela). */
function AvatarEmpresa({ empresa, tamanho = 26 }: { empresa: EmpresaResumo; tamanho?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-[7px] text-[11px] font-bold"
      style={{
        width: tamanho,
        height: tamanho,
        background: `color-mix(in srgb, ${empresa.cor} 16%, transparent)`,
        color: empresa.cor,
      }}
    >
      {empresa.apelido.charAt(0)}
    </span>
  );
}

/** Topbar 60px. Seletor de EMPRESAS (CNPJs) — só o DONO (docs/rbac.md), se houver empresas. */
export function Topbar() {
  const { sessao } = useSessao();
  const { alternar } = useTema();
  const { toast } = useToast();
  const router = useRouter();

  return (
    <header className="flex h-[60px] shrink-0 items-center gap-2.5 border-b border-borda px-4">
      {podeTrocarDeConta(sessao.papel) && <SeletorEmpresa />}

      <div className="flex min-w-[70px] flex-[0_1_320px] items-center gap-2 rounded-controle border border-borda bg-surface px-3 py-1.5">
        <MagnifyingGlass className="size-[15px] shrink-0 text-txt-muted" aria-hidden="true" />
        <input
          type="search"
          placeholder="Buscar em tudo…"
          aria-label="Buscar em tudo"
          className="w-full min-w-0 border-none bg-transparent text-[13px] text-txt-primary placeholder:text-txt-faint"
        />
      </div>

      <div className="flex-1" />

      {/* Os dois icones vao no DOM; o CSS mostra o do tema vigente. Assim o botao
          nunca aparece invertido no intervalo ate a hidratacao. */}
      <button
        type="button"
        onClick={alternar}
        title="Alternar entre tema claro e escuro"
        aria-label="Alternar entre tema claro e escuro"
        className={botaoIcone}
      >
        <Sun className="size-4 so-tema-escuro" weight="duotone" aria-hidden="true" />
        <Moon className="size-4 so-tema-claro" weight="duotone" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={() => toast("Você não tem notificações novas", "primario")}
        aria-label="Notificações"
        className="relative shrink-0 cursor-pointer rounded-controle p-1 text-txt-muted transition-colors duration-150 hover:text-txt-primary focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2"
      >
        <Bell className="size-[19px]" weight="duotone" />
        <span className="absolute top-0.5 right-0.5 size-2 rounded-pill border-2 border-deep bg-erro" />
      </button>

      <button
        type="button"
        onClick={async () => {
          await signOut();
          router.push("/login");
          router.refresh();
        }}
        title="Sair da conta"
        className={cn(
          "flex min-w-9 shrink cursor-pointer items-center gap-2.5 overflow-hidden",
          "rounded-controle py-1 pr-1.5 pl-1 transition-colors duration-150 hover:bg-surface",
        )}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-bubble-out text-[12px] font-semibold text-violet-soft">
          {sessao.usuario.iniciais}
        </span>
        <span className="min-w-0 overflow-hidden text-left leading-tight whitespace-nowrap">
          <span className="block truncate text-[12.5px] font-semibold text-txt-primary">
            {sessao.usuario.nome}
          </span>
          <span className="block truncate text-[10.5px] text-txt-muted">{sessao.usuario.cargo}</span>
        </span>
      </button>
    </header>
  );
}

/**
 * Seletor de EMPRESAS do Dono (CNPJs cadastrados). Dropdown DIRETO: "Todas as
 * empresas" + a lista, escolhe uma como ativa (persiste). Abre no clique; fecha
 * ao clicar fora ou no Esc. Some se o tenant não tem empresas cadastradas.
 */
function SeletorEmpresa() {
  const { empresas, ativa, setAtiva, empresaAtiva } = useEmpresa();
  const [aberto, setAberto] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAberto(false);
    };
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [aberto]);

  if (empresas.length === 0) return null;

  function escolher(id: string) {
    setAtiva(id);
    setAberto(false);
  }

  return (
    <div
      ref={ref}
      className="relative shrink-0"
      // Teclado: fecha ao Tab sair do seletor (o Esc/clique-fora ja cobrem o resto).
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setAberto(false);
      }}
    >
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        aria-haspopup="true"
        aria-expanded={aberto}
        className={cn(
          "flex max-w-[220px] cursor-pointer items-center gap-2 rounded-controle border border-borda bg-surface py-1.5 pr-2.5 pl-2",
          "text-[13px] font-medium text-txt-primary transition-colors duration-150 hover:bg-elevated",
          "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
        )}
      >
        {empresaAtiva ? (
          <AvatarEmpresa empresa={empresaAtiva} tamanho={22} />
        ) : (
          <span className="flex size-[22px] shrink-0 items-center justify-center rounded-[7px] bg-elevated text-txt-muted">
            <Buildings className="size-3.5" weight="duotone" aria-hidden="true" />
          </span>
        )}
        <span className="truncate">{empresaAtiva ? empresaAtiva.apelido : "Todas as empresas"}</span>
        <CaretDown
          className={cn("size-3.5 shrink-0 text-txt-muted transition-transform duration-150", aberto && "rotate-180")}
          weight="bold"
          aria-hidden="true"
        />
      </button>

      {aberto && (
        <div
          aria-label="Empresas"
          className="absolute top-[calc(100%+6px)] left-0 z-50 max-h-[70vh] w-72 overflow-y-auto rounded-card border border-borda-3 bg-surface p-1.5"
          style={{ boxShadow: "var(--sombra-toast)" }}
        >
          <ItemEmpresa
            selecionada={ativa === TODAS_EMPRESAS}
            titulo="Todas as empresas"
            subtitulo={`Visão consolidada · ${empresas.length} ${empresas.length === 1 ? "empresa" : "empresas"}`}
            avatar={
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-elevated text-txt-muted">
                <Buildings className="size-[18px]" weight="duotone" aria-hidden="true" />
              </span>
            }
            onClick={() => escolher(TODAS_EMPRESAS)}
          />

          <div className="my-1 h-px bg-borda" />

          {empresas.map((e) => (
            <ItemEmpresa
              key={e.id}
              selecionada={ativa === e.id}
              titulo={e.apelido}
              subtitulo={e.tipo}
              avatar={<AvatarEmpresa empresa={e} tamanho={36} />}
              onClick={() => escolher(e.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ItemEmpresa({
  selecionada,
  titulo,
  subtitulo,
  avatar,
  onClick,
}: {
  selecionada: boolean;
  titulo: string;
  subtitulo: string;
  avatar: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={selecionada ? "true" : undefined}
      onClick={onClick}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2.5 rounded-controle px-2 py-2 text-left transition-colors duration-150",
        "hover:bg-elevated focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
        selecionada && "bg-elevated",
      )}
    >
      {avatar}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold text-txt-primary">{titulo}</span>
        <span className="block truncate text-[11px] text-txt-muted">{subtitulo}</span>
      </span>
      {selecionada && <Check className="size-4 shrink-0 text-primario" weight="bold" aria-hidden="true" />}
    </button>
  );
}
