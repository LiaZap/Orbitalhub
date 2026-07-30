import { Skeleton } from "@/components/ui/skeleton";

/** Estado CARREGANDO — mesma malha da tela (titulo + abas + cards), sem pulo de layout. */
export default function ProcessosLoading() {
  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7">
      <div className="space-y-2">
        <Skeleton className="h-8 w-80" />
        <Skeleton className="h-3.5 w-96" />
      </div>

      <div className="mt-4.5 mb-5 flex gap-1.5 border-b border-borda pb-2.5">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-5 w-24" />
        ))}
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3.5">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-[102px] rounded-card" />
        ))}
      </div>
    </div>
  );
}
