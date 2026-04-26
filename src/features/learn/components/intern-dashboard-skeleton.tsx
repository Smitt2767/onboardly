import { Skeleton } from '@/components/ui/skeleton'

export function InternDashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {/* Left column */}
      <div className="flex flex-col gap-5 lg:col-span-2">
        {/* Today's focus */}
        <div className="border-border/60 bg-card rounded-2xl border p-6">
          <Skeleton className="mb-4 h-4 w-32" />
          <Skeleton className="mb-2 h-6 w-64" />
          <Skeleton className="mb-4 h-4 w-48" />
          <Skeleton className="h-10 w-40 rounded-lg" />
        </div>

        {/* Weekly progress */}
        <div className="border-border/60 bg-card rounded-2xl border p-6">
          <Skeleton className="mb-3 h-5 w-44" />
          <Skeleton className="mb-4 h-4 w-72" />
          <Skeleton className="mb-4 h-2 w-full rounded-full" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-5 rounded-full" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right column */}
      <div className="flex flex-col gap-5">
        {/* Announcements preview */}
        <div className="border-border/60 bg-card rounded-2xl border p-5">
          <Skeleton className="mb-3 h-4 w-28" />
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="space-y-1">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        </div>

        {/* Score */}
        <div className="border-border/60 bg-card rounded-2xl border p-5">
          <Skeleton className="mb-2 h-4 w-20" />
          <Skeleton className="h-8 w-24" />
        </div>
      </div>
    </div>
  )
}
