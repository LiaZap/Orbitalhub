"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import * as React from "react";
import { ArrowRight, CircleNotch } from "@phosphor-icons/react";

import { AnelOrbital } from "@/components/ui/anel-orbital";
import { Botao } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { authClient, signIn } from "@/lib/auth-client";
import type { MarcaTenant } from "@/lib/mocks/contas";

/**
 * Login white-label. A MARCA (logo, nome, tagline) vem do TENANT — cada cliente
 * ve o proprio login, nunca um "Orbital Hub" fixo. As CORES sao sempre as do
 * Orbital (tokens, dois temas); a Orbital aparece so no "Powered by" do rodape.
 *
 * Auth real (Better Auth, e-mail+senha). "Entrar" autentica; o cookie de sessão
 * é setado e o /painel passa a ler a sessão real (getSessao). Convite-only.
 */
export function TelaLogin({ marca }: { marca: MarcaTenant }) {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = React.useState("");
  const [senha, setSenha] = React.useState("");
  const [enviando, setEnviando] = React.useState(false);

  async function entrar(evento: React.FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    if (!email.trim() || !senha.trim()) {
      toast("Informe e-mail e senha para entrar.", "atencao");
      return;
    }
    setEnviando(true);
    const { error } = await signIn.email({ email: email.trim().toLowerCase(), password: senha });
    if (error) {
      setEnviando(false);
      toast(error.message ? "E-mail ou senha inválidos." : "Não foi possível entrar. Tente de novo.", "erro");
      return;
    }
    toast(`Bem-vindo de volta à ${marca.nome}.`, "sucesso");
    router.push("/painel");
    router.refresh();
  }

  async function esqueci() {
    const alvo = email.trim().toLowerCase();
    if (!alvo) {
      toast("Digite seu e-mail primeiro para receber o link.", "atencao");
      return;
    }
    const { error } = await authClient.requestPasswordReset({ email: alvo, redirectTo: "/reset-password" });
    // Não revela se o e-mail existe (evita enumeração de usuários).
    if (error) {
      toast("Não foi possível enviar agora. Tente de novo.", "erro");
      return;
    }
    toast("Se o e-mail existir, enviamos um link para redefinir a senha.", "sucesso");
  }

  return (
    <main className="grid min-h-screen w-full grid-cols-1 bg-surface lg:grid-cols-2">
      {/* ESQUERDA — painel de marca do CLIENTE (visivel do lg pra cima) */}
      <section className="relative hidden items-center justify-center overflow-hidden bg-deep px-16 lg:flex">
        {/* Círculos difusos sutis — a textura do painel (tokens, sem hex) */}
        <div className="pointer-events-none absolute top-1/4 -left-24 size-96 rounded-full bg-primario/10 blur-3xl" />
        <div className="pointer-events-none absolute right-0 bottom-1/4 size-80 rounded-full bg-ciano/10 blur-3xl" />

        <div className="relative z-10 max-w-lg motion-safe:animate-rise">
          <LogoDaMarca marca={marca} tamanho={54} />

          <h1 className="mt-9 max-w-[420px] font-display text-[34px] leading-[1.25] font-medium text-txt-primary">
            {marca.tagline}
          </h1>
          <p className="mt-4 max-w-[400px] text-[13.5px] leading-[1.6] text-txt-muted">
            {marca.subtitulo}
          </p>

          {/* dots decorativos (padrao da referencia) */}
          <div className="mt-10 flex items-center gap-1.5" aria-hidden="true">
            <span className="h-1 w-8 rounded-pill bg-primario" />
            <span className="size-1 rounded-pill bg-txt-faint" />
            <span className="size-1 rounded-pill bg-txt-faint" />
          </div>
        </div>
      </section>

      {/* DIREITA — formulario */}
      <section className="flex items-center justify-center px-6 py-10">
        <form onSubmit={entrar} className="w-full max-w-[400px] motion-safe:animate-rise">
          {/* Marca compacta so no mobile (o painel esquerdo fica oculto) */}
          <div className="mb-9 lg:hidden">
            <LogoDaMarca marca={marca} tamanho={40} />
          </div>

          <h2 className="font-display text-[24px] font-bold text-txt-primary">Bem-vindo de volta</h2>
          <p className="mt-1.5 mb-7 text-[13px] text-txt-muted">Acesse sua conta para continuar</p>

          <div className="mb-4">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="h-11 text-[13.5px]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="login-senha">Senha</Label>
              <button
                type="button"
                onClick={esqueci}
                className="mb-1.5 rounded-controle text-[12px] text-txt-muted transition-colors hover:text-txt-primary focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2"
              >
                Esqueci a senha
              </button>
            </div>
            <Input
              id="login-senha"
              type="password"
              autoComplete="current-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              className="h-11 text-[13.5px]"
            />
          </div>

          <Botao
            type="submit"
            variante="primario"
            tamanho="lg"
            disabled={enviando}
            className="mt-6 h-11 w-full text-[14px] font-semibold"
          >
            {enviando ? (
              <CircleNotch className="size-4 animate-spin" weight="bold" />
            ) : (
              <>
                Entrar
                <ArrowRight className="size-4" weight="bold" />
              </>
            )}
          </Botao>

          <p className="mt-8 text-center text-[13px] text-txt-muted">
            Não tem conta?{" "}
            <button
              type="button"
              onClick={() => toast(`Peça um convite ao administrador da ${marca.nome}.`, "primario")}
              className="rounded-controle font-semibold text-txt-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ciano focus-visible:outline-offset-2"
            >
              Criar conta
            </button>
          </p>

          <div className="mt-10 flex items-center justify-center gap-1.5 text-[10.5px] text-txt-muted">
            Powered by
            <Image src="/marca/orbital-mark-light.png" alt="" width={13} height={13} className="so-tema-escuro h-3 w-auto opacity-70" />
            <Image src="/marca/orbital-mark-dark.png" alt="" width={13} height={13} className="so-tema-claro h-3 w-auto opacity-70" />
            <span className="font-display text-[10.5px] font-bold text-txt-primary opacity-70">ORBITAL</span>
          </div>
        </form>
      </section>
    </main>
  );
}

/**
 * Lockup da marca do cliente: logo enviado, se houver; senao o anel orbital com
 * o monograma + nome + segmento (mesmo tratamento da sidebar).
 */
function LogoDaMarca({ marca, tamanho }: { marca: MarcaTenant; tamanho: number }) {
  if (marca.logoUrl) {
    return (
      <Image
        src={marca.logoUrl}
        alt={marca.nome}
        width={tamanho * 3}
        height={tamanho}
        className="h-auto w-auto object-contain"
        style={{ maxHeight: tamanho }}
        priority
      />
    );
  }

  return (
    <div className="flex items-center gap-3">
      <AnelOrbital tamanho={tamanho}>
        <span style={{ fontSize: tamanho * 0.4 }}>{marca.monograma}</span>
      </AnelOrbital>
      <div className="min-w-0">
        <div className="font-display text-[18px] font-bold text-txt-primary">{marca.nome}</div>
        <div className="text-[11.5px] text-txt-muted">{marca.segmento}</div>
      </div>
    </div>
  );
}
