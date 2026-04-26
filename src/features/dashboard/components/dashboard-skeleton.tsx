import { Skeleton } from '@/components/ui/skeleton'

function BannerSkeleton() {
  return <Skeleton className="h-10 w-full rounded-lg bg-white/6" />
}

function CohortSkeleton() {
  return (
    <div className="flex items-center gap-6 rounded-xl border border-white/8 bg-white/3 px-6 py-5">
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-40 bg-white/8" />
        <Skeleton className="h-3 w-24 bg-white/5" />
      </div>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="space-y-1.5 text-center">
          <Skeleton className="mx-auto h-6 w-10 bg-white/8" />
          <Skeleton className="mx-auto h-2.5 w-16 bg-white/5" />
        </div>
      ))}
    </div>
  )
}

function InternCardSkeleton() {
  return (
    <div className="rounded-xl border border-white/8 bg-white/3 p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="size-9 shrink-0 rounded-full bg-white/8" />
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-3.5 w-28 bg-white/8" />
          <Skeleton className="h-2.5 w-20 bg-white/5" />
        </div>
        <Skeleton className="size-5 rounded bg-white/5" />
      </div>
      <div className="space-y-1">
        <div className="flex justify-between">
          <Skeleton className="h-2.5 w-16 bg-white/5" />
          <Skeleton className="h-2.5 w-8 bg-white/5" />
        </div>
        <Skeleton className="h-1 w-full rounded-full bg-white/6" />
      </div>
      <div className="flex justify-between">
        <Skeleton className="h-2.5 w-20 bg-white/5" />
        <Skeleton className="h-2.5 w-12 bg-white/5" />
      </div>
    </div>
  )
}

function ActivitySkeleton() {
  return (
    <div className="rounded-xl border border-white/8 bg-white/3 p-5 space-y-3">
      <Skeleton className="h-4 w-28 bg-white/8" />
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-7 shrink-0 rounded-full bg-white/6" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-3/4 bg-white/6" />
            <Skeleton className="h-2.5 w-1/2 bg-white/4" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-4 p-6">
      <BannerSkeleton />
      <CohortSkeleton />
      <div className="flex gap-4">
        <div className="flex-1 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 content-start">
          {Array.from({ length: 6 }).map((_, i) => (
            <InternCardSkeleton key={i} />
          ))}
        </div>
        <div className="w-72 shrink-0 space-y-4">
          <ActivitySkeleton />
          <Skeleton className="h-24 w-full rounded-xl bg-white/3" />
        </div>
      </div>
    </div>
  )
}
