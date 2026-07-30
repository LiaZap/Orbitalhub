import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Estado CARREGANDO do funil — mesma malha do board, sem os numeros. */
export function FunilEsqueleto() {
  return (
    <div className="mx-auto w-full max-w-[1320px] px-8 py-7">
      <div className="mb-4.5 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-3.5 w-80" />
        </div>
        <Skeleton className="h-9 w-44 rounded-controle" />
      </div>

      <div className="mb-4.5 grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(190px,1fr))]">
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} className="flex flex-col gap-2 px-5 py-4.5">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-6 w-20" />
          </Card>
        ))}
      </div>

      <div className="grid gap-3.5 [grid-template-columns:repeat(4,minmax(225px,1fr))]">
        {[0, 1, 2, 3].map((coluna) => (
          <div
            key={coluna}
            className="flex min-h-[340px] flex-col gap-2.5 rounded-card border border-hairline bg-kanban p-2.5"
          >
            <Skeleton className="mx-1 h-3 w-24" />
            {[0, 1].map((card) => (
              <div key={card} className="rounded-card border border-borda bg-surface px-[13px] py-3">
                <Skeleton className="h-3.5 w-3/5" />
                <Skeleton className="mt-2 h-3 w-4/5" />
                <Skeleton className="mt-2.5 h-4 w-20 rounded-pill" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
