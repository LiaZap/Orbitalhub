import { cn } from "@/lib/utils";

/** Skeleton de carregamento. Respeita prefers-reduced-motion (globals.css). */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("animate-pulse rounded-controle bg-elevated", className)}
      aria-hidden="true"
      {...props}
    />
  );
}

/** Bloco pronto para uma linha de tabela ou item de lista. */
export function SkeletonLinha({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 py-3", className)}>
      <Skeleton className="size-9 rounded-pill" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-2/5" />
        <Skeleton className="h-3 w-3/5" />
      </div>
    </div>
  );
}
