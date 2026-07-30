"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CircleNotch } from "@phosphor-icons/react";

import { Botao } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

/** Form de redefinição: lê o `token` do link do e-mail e grava a nova senha. */
export function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const { toast } = useToast();
  const [senha, setSenha] = React.useState("");
  const [enviando, setEnviando] = React.useState(false);

  async function redefinir(evento: React.FormEvent) {
    evento.preventDefault();
    if (enviando) return;
    if (!token) {
      toast("Link inválido. Peça um novo e-mail de redefinição.", "erro");
      return;
    }
    if (senha.length < 8) {
      toast("A senha precisa de ao menos 8 caracteres.", "atencao");
      return;
    }
    setEnviando(true);
    const { error } = await authClient.resetPassword({ newPassword: senha, token });
    if (error) {
      setEnviando(false);
      toast("Link inválido ou expirado. Peça um novo e-mail.", "erro");
      return;
    }
    toast("Senha redefinida! Entre com a nova senha.", "sucesso");
    router.push("/login");
  }

  return (
    <form onSubmit={redefinir} className="w-full max-w-[380px] motion-safe:animate-rise">
      <h1 className="font-display text-[24px] font-bold text-txt-primary">Definir nova senha</h1>
      <p className="mt-1 mb-6 text-[13px] text-txt-muted">Escolha uma senha de ao menos 8 caracteres.</p>

      <Label htmlFor="nova-senha">Nova senha</Label>
      <Input
        id="nova-senha"
        type="password"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        minLength={8}
        autoComplete="new-password"
        autoFocus
        className="mt-1.5"
      />

      <Botao type="submit" tamanho="movel" disabled={enviando} className="mt-5">
        {enviando ? (
          <CircleNotch className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <>
            Redefinir senha
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </Botao>
    </form>
  );
}
