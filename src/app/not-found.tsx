import Link from "next/link";

import { Botao } from "@/components/ui/button";

/** 404 — endereço inexistente. */
export default function NaoEncontrado() {
  return (
    <main className="grid min-h-screen place-items-center bg-deep px-6 text-center">
      <div className="max-w-md motion-safe:animate-rise">
        <p className="font-display text-[64px] leading-none font-bold text-txt-primary">404</p>
        <h1 className="mt-3 text-[18px] font-semibold text-txt-primary">Página não encontrada</h1>
        <p className="mt-2 text-[13px] text-txt-muted">
          Este endereço não existe ou foi movido.
        </p>
        <Botao asChild className="mt-5">
          <Link href="/painel">Voltar ao início</Link>
        </Botao>
      </div>
    </main>
  );
}
