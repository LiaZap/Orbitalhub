import { AnelProgresso } from "@/components/ui/anel-orbital";
import { Card, CardTitulo } from "@/components/ui/card";
import { ENTREGAS } from "@/lib/mocks/painel";

const PERCENTUAL = Math.round((ENTREGAS.concluidas / ENTREGAS.total) * 100);

/**
 * "Entregas do mes" — anel de progresso (um dos usos permitidos do anel orbital).
 * `compacto` = variantes B/C, com o anel ao lado do texto.
 */
export function CartaoEntregas({ compacto = false }: { compacto?: boolean }) {
  if (compacto) {
    return (
      <Card className="flex items-center gap-4 p-5">
        <AnelProgresso
          valor={ENTREGAS.concluidas}
          total={ENTREGAS.total}
          tamanho={88}
          espessura={4}
        >
          <span className="tabular font-display text-[20px] font-bold text-txt-primary">
            {PERCENTUAL}%
          </span>
        </AnelProgresso>

        <div>
          <CardTitulo className="text-[15px]">Entregas do mês</CardTitulo>
          <p className="mt-1 text-[12.5px] text-txt-muted">
            {ENTREGAS.concluidas} de {ENTREGAS.total} concluídas
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col items-center justify-center gap-2.5 p-5">
      <CardTitulo className="self-start">Entregas do mês</CardTitulo>

      <AnelProgresso
        valor={ENTREGAS.concluidas}
        total={ENTREGAS.total}
        tamanho={130}
        espessura={3}
      >
        <span className="tabular font-display text-[22px] font-bold text-txt-primary">
          {ENTREGAS.concluidas} de {ENTREGAS.total}
        </span>
        <span className="text-[10px] text-txt-muted">concluídas</span>
      </AnelProgresso>

      <p className="text-center text-[12px] text-txt-muted">
        {ENTREGAS.emProducao} entregas em produção pelo time Orbital
      </p>
    </Card>
  );
}
