import { Skeleton } from "@/components/ui/skeleton";

/** Estado CARREGANDO — mesma malha da tela (KPIs + grafico + DRE), sem pulo. */
export default function FinanceiroLoading() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-8 py-7">
      <div className="mb-4.5 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-3.5 w-96" />
        </div>
        <Skeleton className="h-9 w-[420px] max-w-full" />
      </div>

      <Skeleton className="mb-4.5 h-7 w-72" />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[100px] rounded-card" />
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Skeleton className="h-[280px] rounded-card" />
        <Skeleton className="h-[280px] rounded-card" />
      </div>
    </div>
  );
}
