import { Skeleton, SkeletonLinha } from "@/components/ui/skeleton";

/** Estado CARREGANDO das 3 colunas — mesma malha da tela, sem pulo de layout. */
export default function ConversasLoading() {
  return (
    <div className="flex min-h-0 min-w-[960px] flex-1">
      <div className="w-[300px] shrink-0 border-r border-borda px-4 pt-[18px]">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-4 w-32 rounded-pill" />
        </div>
        <Skeleton className="mt-3 h-9 w-full" />
        <div className="mt-2.5 flex gap-1.5">
          <Skeleton className="h-6 w-16 rounded-pill" />
          <Skeleton className="h-6 w-28 rounded-pill" />
          <Skeleton className="h-6 w-16 rounded-pill" />
        </div>
        <div className="mt-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <SkeletonLinha key={i} />
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-borda px-5 py-3">
          <Skeleton className="size-[38px] rounded-pill" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-3 w-56" />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2.5 bg-deep p-5">
          <Skeleton className="h-14 w-[55%] rounded-card" />
          <Skeleton className="h-14 w-[45%] self-end rounded-card" />
          <Skeleton className="h-10 w-[40%] rounded-card" />
        </div>
        <div className="border-t border-borda px-5 py-3">
          <Skeleton className="h-[38px] w-full" />
        </div>
      </div>

      <div className="w-[280px] shrink-0 space-y-4 border-l border-borda p-[18px]">
        <Skeleton className="mx-auto size-[62px] rounded-pill" />
        <Skeleton className="mx-auto h-3 w-32" />
        <Skeleton className="h-16 w-full rounded-card" />
        <Skeleton className="h-16 w-full rounded-card" />
      </div>
    </div>
  );
}
