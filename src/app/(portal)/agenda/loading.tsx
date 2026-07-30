import { Skeleton } from "@/components/ui/skeleton";

/** Estado CARREGANDO — a mesma malha da tela (grade + painel Hoje), sem pulo de layout. */
export default function AgendaLoading() {
  return (
    <div className="mx-auto w-full max-w-[1320px] px-8 py-7">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-72" />
          <Skeleton className="h-3.5 w-52" />
        </div>
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-44" />
        </div>
      </div>

      <div className="mb-3.5 flex gap-3.5">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-3 w-24" />
        ))}
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_270px]">
        <Skeleton className="h-[620px] rounded-card" />
        <Skeleton className="h-[320px] rounded-card" />
      </div>
    </div>
  );
}
