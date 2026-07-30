import { Card } from "@/components/ui/card";
import { RESUMO_ESTRATEGISTA } from "@/lib/mocks/anuncios";

/**
 * "Resumo do estrategista" — o unico card da tela com BORDA AZUL TRANSLUCIDA
 * (primario a 25%), para destacar que ali fala uma pessoa, nao um numero.
 * Texto humano, sem jargao, assinado por quem cuida da conta (design_handoff, tela 6).
 */
export function ResumoEstrategista() {
  const { autor, iniciais, cargo, data, texto } = RESUMO_ESTRATEGISTA;

  return (
    <Card
      className="border-primario/25 p-5 motion-safe:animate-rise"
      style={{ animationDelay: "150ms" }}
    >
      <div className="mb-2.5 flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-[34px] shrink-0 items-center justify-center rounded-pill bg-ciano/12 text-[12px] font-semibold text-ciano"
        >
          {iniciais}
        </span>
        <div className="min-w-0">
          <h2 className="text-[13px] font-semibold text-txt-primary">Resumo do estrategista</h2>
          <p className="truncate text-[11px] text-txt-muted">
            {autor} · {cargo} · {data}
          </p>
        </div>
      </div>

      <p className="text-[13px] leading-relaxed text-txt-soft">{texto}</p>
    </Card>
  );
}
