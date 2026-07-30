import { Skeleton } from "@/components/ui/skeleton";

/** Estado CARREGANDO — mesma malha da tela (KPIs + ranking), sem pulo de layout. */
export default function EquipeLoading() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-8 py-7">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-80" />
          <Skeleton className="h-3.5 w-96" />
        </div>
        <Skeleton className="h-7 w-52 rounded-pill" />
      </div>

      <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[96px] rounded-card" />
        ))}
      </div>

      <Skeleton className="h-[240px] rounded-card" />
    </div>
  );
}
