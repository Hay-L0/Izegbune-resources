import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-label="Loading dashboard overview" role="status">
      {/* Header skeleton */}
      <div className="flex flex-col gap-4 rounded-lg border border-border bg-surface px-5 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:py-6">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-48" />
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-9 w-20" />
        </div>
      </div>

      {/* Metrics skeleton */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-lg border border-border bg-brand-navy-darkest/90 p-6 lg:col-span-5">
          <Skeleton className="h-4 w-36 bg-white/15" />
          <Skeleton className="mt-4 h-12 w-24 bg-white/20" />
          <Skeleton className="mt-3 h-3 w-full bg-white/15" />
          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-4">
            <Skeleton className="h-10 w-full bg-white/15" />
            <Skeleton className="h-10 w-full bg-white/15" />
            <Skeleton className="h-10 w-full bg-white/15" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-lg border border-border bg-surface p-5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-4 h-9 w-16" />
              <Skeleton className="mt-2 h-3.5 w-40" />
            </div>
          ))}
        </div>
      </div>

      {/* Operational attention skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-border bg-surface p-4">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-3 h-8 w-12" />
            <Skeleton className="mt-2 h-3.5 w-40" />
          </div>
        ))}
      </div>

      {/* Charts skeleton */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-lg border border-border bg-surface p-5 xl:col-span-7">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="mt-5 h-[250px] w-full" />
        </div>
        <div className="rounded-lg border border-border bg-surface p-5 xl:col-span-5">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="mt-5 h-[250px] w-full" />
        </div>
      </div>
    </div>
  );
}
