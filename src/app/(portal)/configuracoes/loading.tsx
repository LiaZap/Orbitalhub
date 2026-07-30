import { Skeleton } from "@/components/ui/skeleton";

/** Estado CARREGANDO — mesma malha da tela (abas + tabela), sem pulo de layout. */
export default function ConfiguracoesLoading() {
  return (
    <div className="mx-auto w-full max-w-[1180px] px-8 py-7">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-3.5 w-80" />
      </div>

      <div className="mt-4.5 mb-5 flex gap-1.5 border-b border-borda pb-2.5">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-6 w-28" />
      </div>

      <div className="mb-3.5 flex justify-end">
        <Skeleton className="h-9 w-44" />
      </div>

      <Skeleton className="h-[300px] rounded-card" />
      <Skeleton className="mt-3.5 h-[104px] rounded-card" />
    </div>
  );
}
