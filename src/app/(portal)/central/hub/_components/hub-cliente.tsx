"use client";

import * as React from "react";
import { DatabaseBackup, RotateCw, UserPlus } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { Card, LabelCaps } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast, type TomToast } from "@/components/ui/toast";
import { salvarConfigHubAction, salvarDominioHubAction } from "@/lib/actions/central";
import { cn } from "@/lib/utils";

/**
 * Gestão do HUB (Central Orbital) — saúde da plataforma, equipe interna da
 * agência e configurações do sistema. Prototipo: "Orbital Hub.dc.html" 777-835.
 *
 * Dados desta tela são LOCAIS (uptime, versão, serviços, equipe interna): não há
 * coerência cruzada com as outras telas da Central, então não vêm de central.ts.
 *
 * RBAC: exclusiva do papel "orbital". A sessão mock devolve sempre o Dono
 * (login real vem depois), e o Shell já redireciona não-orbital para /painel —
 * por isso a guarda aqui é no CLIENTE (útil no "VER COMO" da topbar), sem
 * redirect no servidor que entraria em loop com a sessão Dono. Quando o login
 * real existir, getSessao devolve o papel e a page pode guardar no servidor.
 */

interface Kpi {
  label: string;
  valor: string;
  sub: string;
}

const KPIS: readonly Kpi[] = [
  { label: "Uptime (30d)", valor: "99,98%", sub: "sem incidentes críticos" },
  { label: "Versão", valor: "v2.4.1", sub: "atualizada em 08/07" },
  { label: "Último backup", valor: "hoje, 03:00", sub: "automático · diário" },
  { label: "Mensagens hoje", valor: "1.284", sub: "WhatsApp · todas as contas" },
];

interface Servico {
  nome: string;
  info: string;
  ok: boolean;
}

const SERVICOS: readonly Servico[] = [
  { nome: "API WhatsApp Business", info: "5 sessões conectadas", ok: true },
  { nome: "Sincronização de marketplaces", info: "última sync há 4 min", ok: true },
  { nome: "Lembretes automáticos", info: "312 agendados para hoje", ok: true },
  { nome: "Meta Ads API", info: "latência acima do normal", ok: false },
];

interface Membro {
  nome: string;
  cargo: string;
  papel: string;
  iniciais: string;
  /** Classes do avatar (fundo translúcido + texto na mesma cor-token). */
  avatar: string;
  master?: boolean;
}

const EQUIPE: readonly Membro[] = [
  { nome: "Lucas Tavares", cargo: "Gestor de tráfego", papel: "Admin master", iniciais: "LT", avatar: "bg-primario/15 text-primario", master: true },
  { nome: "Bia Almeida", cargo: "Design", papel: "Operação", iniciais: "BA", avatar: "bg-ciano/15 text-ciano" },
  { nome: "Rafa Gomes", cargo: "Atendimento", papel: "Suporte", iniciais: "RG", avatar: "bg-sucesso/15 text-sucesso" },
];

interface Config {
  chave: keyof EstadoConfig;
  nome: string;
  desc: string;
  aoLigar: string;
  tomLigar: TomToast;
  aoDesligar: string;
  tomDesligar: TomToast;
}

interface EstadoConfig {
  manutencao: boolean;
  novasContas: boolean;
  beta: boolean;
}

/** Config do HUB vinda do servidor (flags + domínio) — ver lerConfigHub. */
export interface ConfigHubProp extends EstadoConfig {
  dominio: string;
}

const CONFIGS: readonly Config[] = [
  {
    chave: "manutencao", nome: "Modo manutenção",
    desc: "Pausa o acesso dos clientes com aviso amigável",
    aoLigar: "Modo manutenção ativado · clientes verão o aviso", tomLigar: "atencao",
    aoDesligar: "Modo manutenção desativado · acesso liberado", tomDesligar: "sucesso",
  },
  {
    chave: "novasContas", nome: "Criação de novas contas",
    desc: "Permite que a equipe crie contas de clientes",
    aoLigar: "Criação de novas contas liberada", tomLigar: "sucesso",
    aoDesligar: "Criação de novas contas pausada", tomDesligar: "atencao",
  },
  {
    chave: "beta", nome: "Recursos em beta",
    desc: "Libera módulos experimentais para contas selecionadas",
    aoLigar: "Recursos em beta liberados", tomLigar: "primario",
    aoDesligar: "Recursos em beta ocultados", tomDesligar: "primario",
  },
];

/** Interruptor acessível (role="switch"), foco ciano, sem sombra. */
function Alternador({
  ligado,
  rotulo,
  onAlternar,
}: {
  ligado: boolean;
  rotulo: string;
  onAlternar: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={rotulo}
      onClick={onAlternar}
      className={cn(
        "relative h-5 w-[34px] shrink-0 cursor-pointer rounded-pill border transition-colors duration-150 ease-out",
        "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
        ligado ? "border-primario bg-primario" : "border-borda-4 bg-transparent",
      )}
    >
      <span
        className={cn(
          "absolute top-1/2 size-3.5 -translate-y-1/2 rounded-pill transition-all duration-150 ease-out",
          ligado ? "left-[calc(100%-2px)] -translate-x-full bg-sobre-solido" : "left-0.5 bg-txt-faint",
        )}
      />
    </button>
  );
}

/** Cabeçalho de card em lista (edge-to-edge, com divisor inferior). */
function CabecalhoLista({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-borda px-5 py-4">
      {children}
    </div>
  );
}

export function HubCliente({ configInicial }: { configInicial: ConfigHubProp }) {
  const { papel } = useSessao();
  const { toast } = useToast();

  const [config, setConfig] = React.useState<EstadoConfig>({
    manutencao: configInicial.manutencao,
    novasContas: configInicial.novasContas,
    beta: configInicial.beta,
  });
  const [dominio, setDominio] = React.useState(configInicial.dominio);
  const dominioSalvo = React.useRef(configInicial.dominio);

  // Guarda de cliente: só a Equipe Orbital vê a Central. O Shell já mandou os
  // outros papéis para /painel; isto cobre a troca de persona pelo "VER COMO".
  if (papel !== "orbital") return null;

  async function alternarConfig(c: Config) {
    const ligado = !config[c.chave];
    setConfig((atual) => ({ ...atual, [c.chave]: ligado }));
    toast(ligado ? c.aoLigar : c.aoDesligar, ligado ? c.tomLigar : c.tomDesligar);
    const r = await salvarConfigHubAction(c.chave, ligado);
    if (!r.ok) {
      setConfig((atual) => ({ ...atual, [c.chave]: !ligado })); // desfaz
      toast(r.aviso ?? "Não foi possível salvar a configuração. Tente de novo.", "erro");
    }
  }

  async function salvarDominio() {
    const valor = dominio.trim();
    if (!valor) {
      setDominio(dominioSalvo.current);
      return;
    }
    if (valor === dominioSalvo.current) return;
    const anterior = dominioSalvo.current;
    dominioSalvo.current = valor;
    setDominio(valor);
    const r = await salvarDominioHubAction(valor);
    if (!r.ok) {
      dominioSalvo.current = anterior;
      setDominio(anterior);
      toast(r.aviso ?? "Não foi possível salvar o domínio. Tente de novo.", "erro");
      return;
    }
    toast(`Domínio base atualizado · ${valor}`, "sucesso");
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7">
      <header className="mb-5.5">
        <h1 className="font-display text-[32px] font-bold text-txt-primary">Gestão do HUB</h1>
        <p className="mt-1 text-[13px] text-txt-muted">
          Saúde da plataforma, equipe interna e configurações do sistema
        </p>
      </header>

      {/* KPIs de saúde da plataforma */}
      <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {KPIS.map((k, i) => (
          <Card
            key={k.label}
            className="flex flex-col gap-1 px-5 py-4.5 motion-safe:animate-rise"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <LabelCaps>{k.label}</LabelCaps>
            <div className="tabular font-display text-[26px] leading-none font-bold text-txt-primary">
              {k.valor}
            </div>
            <div className="text-[11.5px] text-txt-muted">{k.sub}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-4">
          {/* Serviços da plataforma */}
          <section className="overflow-hidden rounded-card border border-borda bg-surface">
            <CabecalhoLista>
              <h2 className="font-display text-[17px] font-medium text-txt-primary">
                Serviços da plataforma
              </h2>
            </CabecalhoLista>
            <ul>
              {SERVICOS.map((sv) => (
                <li
                  key={sv.nome}
                  className="flex items-center gap-3 border-b border-hairline px-5 py-3 last:border-b-0"
                >
                  <span
                    aria-hidden="true"
                    className={cn("size-2 shrink-0 rounded-pill", sv.ok ? "bg-sucesso" : "bg-atencao")}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-txt-primary">{sv.nome}</div>
                    <div className="text-[11px] text-txt-muted">{sv.info}</div>
                  </div>
                  <Badge tom={sv.ok ? "sucesso" : "atencao"}>
                    {sv.ok ? "Operacional" : "Instável"}
                  </Badge>
                  <Botao
                    variante="secundario"
                    tamanho="sm"
                    onClick={() => toast(`${sv.nome} reiniciado · normalizando em instantes`, "primario")}
                  >
                    <RotateCw strokeWidth={1.5} aria-hidden="true" />
                    Reiniciar
                  </Botao>
                </li>
              ))}
            </ul>
          </section>

          {/* Equipe Orbital · acesso ao HQ */}
          <section className="overflow-hidden rounded-card border border-borda bg-surface">
            <CabecalhoLista>
              <h2 className="font-display text-[17px] font-medium text-txt-primary">
                Equipe Orbital · acesso ao HQ
              </h2>
              <Botao
                variante="secundario"
                tamanho="sm"
                onClick={() => toast("Convite de acesso ao HQ enviado", "sucesso")}
              >
                <UserPlus strokeWidth={1.5} aria-hidden="true" />
                Convidar
              </Botao>
            </CabecalhoLista>
            <ul>
              {EQUIPE.map((tm) => (
                <li
                  key={tm.nome}
                  className="flex items-center gap-3 border-b border-hairline px-5 py-3 last:border-b-0"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-[34px] shrink-0 items-center justify-center rounded-pill text-[12px] font-semibold",
                      tm.avatar,
                    )}
                  >
                    {tm.iniciais}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-txt-primary">{tm.nome}</div>
                    <div className="text-[11px] text-txt-muted">{tm.cargo}</div>
                  </div>
                  <Badge tom={tm.master ? "primario" : "neutro"}>{tm.papel}</Badge>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Configurações do sistema */}
        <Card className="flex flex-col gap-3.5 p-5">
          <h2 className="font-display text-[17px] font-medium text-txt-primary">
            Configurações do sistema
          </h2>

          {CONFIGS.map((c) => (
            <div
              key={c.chave}
              className="flex items-center gap-3 border-b border-hairline pb-3"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium text-txt-primary">{c.nome}</div>
                <div className="text-[11px] leading-snug text-txt-muted">{c.desc}</div>
              </div>
              <Alternador
                ligado={config[c.chave]}
                rotulo={c.nome}
                onAlternar={() => alternarConfig(c)}
              />
            </div>
          ))}

          <div>
            <LabelCaps className="mb-1.5 block text-[10.5px]">Domínio base do HUB</LabelCaps>
            <Input
              value={dominio}
              onChange={(e) => setDominio(e.target.value)}
              onBlur={salvarDominio}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
                if (e.key === "Escape") {
                  setDominio(dominioSalvo.current);
                  e.currentTarget.blur();
                }
              }}
              aria-label="Domínio base do HUB"
              className="font-mono text-[12.5px]"
            />
          </div>

          <Botao
            variante="secundario"
            tamanho="md"
            className="w-full"
            onClick={() => toast("Backup manual iniciado · você será avisado ao concluir", "primario")}
          >
            <DatabaseBackup strokeWidth={1.5} aria-hidden="true" />
            Fazer backup agora
          </Botao>
        </Card>
      </div>
    </div>
  );
}
