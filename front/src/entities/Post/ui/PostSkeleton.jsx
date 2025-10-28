import { Skeleton } from '@shared/ui'

export const PostSkeleton = ({ compact = false }) => {
  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-start gap-4">
        {/* Vote section skeleton */}
        <div className="flex flex-col items-center gap-2 min-w-[60px]">
          <Skeleton className="h-8 w-8 rounded" />
          <Skeleton className="h-4 w-6" />
          <Skeleton className="h-8 w-8 rounded" />
        </div>

        {/* Content skeleton */}
        <div className="flex-1 space-y-2">
          <Skeleton className={compact ? "h-5 w-3/4" : "h-6 w-3/4"} />

          {/* Categories */}
          <div className="flex gap-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>

          {/* Content preview */}
          <div className="space-y-1">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            {!compact && <Skeleton className="h-4 w-4/6" />}
          </div>

          {/* Stats and author */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-4 w-16" />
            </div>

            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons skeleton */}
      <div className="border-t pt-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-8 w-8" />
        </div>
      </div>
    </div>
  )
}