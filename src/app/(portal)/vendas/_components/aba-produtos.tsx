"use client";

import * as React from "react";
import { Loader2, RefreshCw } from "lucide-react";

import { useSessao } from "@/components/providers/sessao-provider";
import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Badge } from "@/components/ui/badge";
import { Botao } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { sincronizarProdutoAction } from "@/lib/actions/vendas";
import { temPermissao } from "@/lib/auth/permissoes";
import {
  SYNC_OK,
  gradienteDaThumb,
  preco,
  tomDoSync,
  type Produto,
  type StatusSync,
} from "@/lib/mocks/vendas";
import { cn } from "@/lib/utils";

export interface AbaProdutosProps {
  produtos: readonly Produto[];
  /** Sobe o resultado do Bling — o estado vive no pai (uma verdade so). */
  aoSincronizar: (sku: string, sync: StatusSync) => void;
}

/**
 * Sub-aba "Produtos": estoque + status de sincronizacao com o Bling
 * (verde = sincronizado · ambar = divergencia).
 *
 * O botao "Sincronizar" so aparece em quem esta divergente — nao ha acao a
 * oferecer para um produto que ja bate com o Bling. Ele chama o `blingMock`,
 * que tem a MESMA assinatura do service real (CLAUDE.md: integracao externa
 * entra depois sem tocar na UI).
 *
 * RBAC: sincronizar ESCREVE (mexe no estoque), entao exige `vendas:editar` —
 * nao basta `vendas:ver`. Papeis customizados (docs/rbac.md: o Dono monta a
 * matriz Ver/Criar/Editar/Excluir x modulo) podem ter so a leitura de Vendas;
 * para eles o botao nao existe — modulo OCULTO, nunca desabilitado. E a propria
 * acao revalida, porque o "VER COMO" da topbar troca a persona em runtime.
 */
export function AbaProdutos({ produtos, aoSincronizar }: AbaProdutosProps) {
  const { toast } = useToast();
  const { sessao } = useSessao();

  const podeEditar = temPermissao(sessao, "vendas:editar");

  /** SKU em sincronizacao — a linha troca o icone pelo spinner. */
  const [sincronizando, setSincronizando] = React.useState<string | null>(null);

  async function sincronizar(produto: Produto) {
    if (!temPermissao(sessao, "vendas:editar")) return;

    setSincronizando(produto.sku);
    try {
      const r = await sincronizarProdutoAction(produto.sku);
      if (!r.ok || !r.sync) {
        toast(r.aviso ?? "Não foi possível falar com o Bling agora. Tente de novo.", "erro");
        return;
      }
      aoSincronizar(produto.sku, r.sync);
      toast(`Estoque de ${produto.nome} sincronizado com o Bling`, "sucesso");
    } finally {
      setSincronizando(null);
    }
  }

  if (produtos.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-card border border-borda bg-surface px-8 py-14 text-center motion-safe:animate-rise">
        <AnelOrbital tamanho={64}>
          <span className="text-[22px]">🛰️</span>
        </AnelOrbital>
        <div>
          <p className="font-display text-[17px] font-medium text-txt-primary">
            Nenhum produto em órbita
          </p>
          <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-txt-muted">
            Assim que suas lojas tiverem produtos cadastrados, o estoque de todas elas
            aparece aqui — em uma lista só.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2.5">
      {produtos.map((produto, indice) => {
        const carregando = sincronizando === produto.sku;
        const divergente = produto.sync !== SYNC_OK;

        return (
          <li
            key={produto.sku}
            className="flex items-center gap-3.5 rounded-card border border-borda bg-surface px-4 py-3 motion-safe:animate-rise"
            style={{ animationDelay: `${Math.min(indice, 6) * 50}ms` }}
          >
            <div
              aria-hidden="true"
              className="size-[46px] shrink-0 rounded-[10px] border border-borda"
              style={{ background: gradienteDaThumb(produto.tinta) }}
            />

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold text-txt-primary">
                {produto.nome}
              </p>
              <p className="mt-0.5 truncate text-[11.5px] text-txt-muted">
                SKU {produto.sku} · em {produto.canais} canais
              </p>
            </div>

            <div className="min-w-[70px] shrink-0 text-right">
              <p className="text-[11px] text-txt-muted">Estoque</p>
              <p
                className={cn(
                  "tabular text-[13.5px] font-semibold",
                  produto.estoqueBaixo ? "text-atencao" : "text-txt-primary",
                )}
              >
                {produto.estoque}
              </p>
            </div>

            <div className="min-w-[80px] shrink-0 text-right">
              <p className="text-[11px] text-txt-muted">Preço</p>
              <p className="tabular text-[13.5px] font-semibold text-txt-primary">
                {preco(produto.preco)}
              </p>
            </div>

            <Badge tom={tomDoSync(produto.sync)} className="shrink-0">
              {produto.sync}
            </Badge>

            {divergente && podeEditar && (
              <Botao
                variante="secundario"
                tamanho="icone"
                onClick={() => sincronizar(produto)}
                disabled={carregando}
                aria-label={`Sincronizar o estoque de ${produto.nome} com o Bling`}
                className="shrink-0"
              >
                {carregando ? (
                  <Loader2
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="motion-safe:animate-spin"
                  />
                ) : (
                  <RefreshCw strokeWidth={1.5} aria-hidden="true" />
                )}
              </Botao>
            )}
          </li>
        );
      })}
    </ul>
  );
}
