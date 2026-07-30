import { Skeleton } from "@/components/ui/skeleton";

/** Estado CARREGANDO — mesma malha da grade de trilhas, sem pulo de layout. */
export default function AcademyLoading() {
  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-3.5 w-80" />
      </div>

      <div className="mt-[22px] grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[218px] rounded-card" />
        ))}
      </div>
    </div>
  );
}
