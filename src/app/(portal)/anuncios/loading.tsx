import { Skeleton } from "@/components/ui/skeleton";

/** Estado CARREGANDO — mesma malha da tela (filtros, 7 KPIs, grafico, tabela). */
export default function AnunciosLoading() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-8 py-7">
      <div className="mb-4.5 flex items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-72" />
          <Skeleton className="h-3.5 w-96" />
        </div>
        <Skeleton className="h-9 w-48" />
      </div>

      <div className="mb-4 flex gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-[27px] w-24 rounded-pill" />
        ))}
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(148px,1fr))] gap-3">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Skeleton key={i} className="h-[74px] rounded-card" />
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Skeleton className="h-[268px] rounded-card" />
        <Skeleton className="h-[268px] rounded-card" />
      </div>

      <Skeleton className="mt-4 h-[260px] rounded-card" />
    </div>
  );
}
