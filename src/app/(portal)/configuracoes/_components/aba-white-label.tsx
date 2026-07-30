"use client";

import * as React from "react";
import { ArrowRight, Upload } from "lucide-react";

import { useAplicadorTema } from "@/components/providers/aplicador-tema";
import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";
import { Card, CardDescricao, CardTitulo, LabelCaps } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { removerLogoAction, salvarLogoAction } from "@/lib/actions/tema";
import { CORES_DAS_ETAPAS, DOMINIO_PADRAO } from "@/lib/mocks/configuracoes";
import { DETALHES_POR_NICHO } from "@/lib/mocks/funil";
import { NICHOS, type Nicho } from "@/lib/nichos/presets";
import { cn } from "@/lib/utils";

const LOGO_TIPOS = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const LOGO_MAX_BYTES = 256 * 1024;

function lerComoDataUri(arquivo: File): Promise<string> {
  return new Promise((resolver, rejeitar) => {
    const fr = new FileReader();
    fr.onload = () => resolver(String(fr.result));
    fr.onerror = () => rejeitar(fr.error);
    fr.readAsDataURL(arquivo);
  });
}

function chip(ativo: boolean): string {
  return cn(
    "cursor-pointer rounded-pill border px-3 py-1.5 text-[12px] font-medium",
    "transition-colors duration-150 ease-out",
    "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
    ativo
      ? "border-primario bg-primario/15 text-violet-soft"
      : "border-borda-2 text-txt-muted hover:border-borda-4 hover:text-txt-primary",
  );
}

/**
 * White-label da EMPRESA DO DONO — marca (logo/domínio) e PRESET DE SEGMENTO com
 * preview ao vivo. Escopo: só a conta da sessão; a gestão de outros clientes da
 * agência mora na Central Orbital, não aqui. O tema (acento/fundo) fica na aba
 * Aparência. O preview lê os presets de src/lib/nichos/presets.ts — nada de nome
 * de etapa hardcodado.
 */
export function AbaWhiteLabel() {
  const { sessao, nicho: nichoAtual } = useSessao();
  const { logo, aplicarLogo } = useAplicadorTema();
  const { toast } = useToast();

  const [dominio, setDominio] = React.useState(DOMINIO_PADRAO);
  /** Preview: comeca no nicho do tenant da sessao. */
  const [previa, setPrevia] = React.useState<Nicho>(sessao.conta.nicho);
  const inputLogo = React.useRef<HTMLInputElement>(null);

  const preset = NICHOS[previa];
  const exemploDeCard = DETALHES_POR_NICHO[previa][0] ?? "—";

  async function aoEscolherLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = ""; // permite reenviar o mesmo arquivo
    if (!arquivo) return;
    if (!LOGO_TIPOS.includes(arquivo.type)) {
      toast("Formato inválido. Use PNG, JPG, WEBP ou SVG.", "erro");
      return;
    }
    if (arquivo.size > LOGO_MAX_BYTES) {
      toast("Imagem muito grande (máx. 256 KB).", "erro");
      return;
    }
    const dataUri = await lerComoDataUri(arquivo);
    const anterior = logo;
    aplicarLogo(dataUri); // preview instantâneo na sidebar
    const r = await salvarLogoAction(dataUri);
    if (!r.ok) {
      aplicarLogo(anterior);
      toast(r.aviso ?? "Não foi possível enviar a logo.", "erro");
      return;
    }
    toast("Logo atualizada", "sucesso");
  }

  async function removerLogo() {
    const anterior = logo;
    aplicarLogo(null);
    const r = await removerLogoAction();
    if (!r.ok) {
      aplicarLogo(anterior);
      toast(r.aviso ?? "Não foi possível remover a logo.", "erro");
      return;
    }
    toast("Logo removida", "sucesso");
  }

  function aplicarPreset() {
    toast(
      `Preset "${preset.label}" aplicado · o funil vira "${preset.funil}" e as cobranças, "${preset.cobrancaNav}"`,
      "sucesso",
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-5">
        <CardTitulo>Marca · {sessao.conta.nome}</CardTitulo>
        <CardDescricao className="mt-1 mb-4">
          A marca da sua empresa em destaque; a Orbital fica no rodapé.
        </CardDescricao>

        <div className="grid items-start gap-4 md:grid-cols-2">
          <div>
            <LabelCaps className="mb-2 block">LOGO DA EMPRESA</LabelCaps>
            <button
              type="button"
              onClick={() => inputLogo.current?.click()}
              className={cn(
                "flex w-full cursor-pointer flex-col items-center gap-2 rounded-[10px]",
                "border border-dashed border-borda-4 p-4.5 text-center",
                "transition-colors duration-150 ease-out hover:border-primario/50",
                "focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2",
              )}
            >
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element -- data URI base64
                <img
                  src={logo}
                  alt={`Logo de ${sessao.conta.nome}`}
                  className="size-[46px] rounded-[10px] bg-logo-fundo object-contain p-1"
                />
              ) : (
                <AnelOrbital tamanho={34}>
                  <span className="text-[13px]">{sessao.conta.monograma}</span>
                </AnelOrbital>
              )}
              <span className="flex items-center gap-1.5 text-[11.5px] text-txt-muted">
                <Upload className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                {logo ? "Trocar logo (PNG, SVG…)" : "Enviar um PNG ou SVG"}
              </span>
            </button>
            <input
              ref={inputLogo}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={aoEscolherLogo}
            />
            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-txt-faint">PNG, JPG, WEBP ou SVG · até 256 KB</span>
              {logo && (
                <button
                  type="button"
                  onClick={removerLogo}
                  className="text-txt-muted underline transition-colors hover:text-erro focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2"
                >
                  Remover
                </button>
              )}
            </div>
          </div>

          <div>
            <LabelCaps className="mb-2 block" id="rotulo-dominio">
              DOMÍNIO
            </LabelCaps>
            <Input
              aria-labelledby="rotulo-dominio"
              value={dominio}
              onChange={(e) => setDominio(e.target.value)}
              className="font-mono"
            />
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-sucesso">
              <span aria-hidden="true" className="size-[7px] rounded-pill bg-sucesso" />
              SSL ativo · DNS verificado
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <CardTitulo>Preset de segmento</CardTitulo>
        <CardDescricao className="mt-1 mb-3.5">
          Cada nicho ganha a linguagem certa: o preset renomeia o funil, as etapas e as
          cobranças da conta. Escolha um segmento para ver ao vivo em Funil e{" "}
          {nichoAtual.cobrancaNav}.
        </CardDescricao>

        <div role="group" aria-label="Segmento da conta" className="mb-4 flex flex-wrap gap-1.5">
          {(Object.keys(NICHOS) as Nicho[]).map((chave) => (
            <button
              key={chave}
              type="button"
              onClick={() => setPrevia(chave)}
              aria-pressed={previa === chave}
              className={chip(previa === chave)}
            >
              {NICHOS[chave].label}
            </button>
          ))}
        </div>

        <div className="grid gap-3.5 md:grid-cols-2">
          <div className="rounded-[10px] border border-borda bg-deep p-3.5">
            <LabelCaps className="mb-2 block text-[10.5px] tracking-[0.05em]">
              FUNIL DESTE SEGMENTO
            </LabelCaps>
            <p className="mb-2 text-[12.5px] font-semibold text-txt-primary">{preset.funil}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {preset.etapas.map((etapa, i) => (
                <React.Fragment key={etapa}>
                  <span
                    className="rounded-pill px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap"
                    style={{
                      color: CORES_DAS_ETAPAS[i],
                      background: `color-mix(in srgb, ${CORES_DAS_ETAPAS[i]} 10%, transparent)`,
                    }}
                  >
                    {etapa}
                  </span>
                  {i < preset.etapas.length - 1 && (
                    <ArrowRight
                      className="size-3.5 text-txt-faint"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="rounded-[10px] border border-borda bg-deep p-3.5">
            <LabelCaps className="mb-2 block text-[10.5px] tracking-[0.05em]">
              COMO O SISTEMA FALA
            </LabelCaps>
            <dl className="text-[12.5px] leading-relaxed text-txt-soft">
              <div className="flex gap-1.5">
                <dt>Módulo de cobrança:</dt>
                <dd className="font-semibold text-txt-primary">{preset.cobrancaNav}</dd>
              </div>
              <div className="flex gap-1.5">
                <dt>Documento:</dt>
                <dd className="font-semibold text-txt-primary">{preset.documento}</dd>
              </div>
              <div className="flex gap-1.5">
                <dt>Exemplo de card:</dt>
                <dd className="font-semibold text-txt-primary">{exemploDeCard}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Botao onClick={aplicarPreset} disabled={previa === sessao.conta.nicho}>
            Aplicar preset à conta
          </Botao>
        </div>
      </Card>
    </div>
  );
}
