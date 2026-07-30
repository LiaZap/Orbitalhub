import { Skeleton } from "@/components/ui/skeleton";

/** Estado CARREGANDO — mesma malha da tela (KPIs + lista), sem pulo de layout. */
export default function CobrancasLoading() {
  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7">
      <div className="mb-4.5 flex items-end justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-72" />
          <Skeleton className="h-3.5 w-96" />
        </div>
        <Skeleton className="h-9 w-36" />
      </div>

      <div className="mb-4.5 grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3.5">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[92px] rounded-card" />
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-[62px] rounded-card" />
        ))}
      </div>
    </div>
  );
}
