import { Card, CardContent, Skeleton } from '@shared/ui'

export const FeedSkeleton = () => (
  <div className="space-y-4">
    {[...Array(5)].map((_, i) => (
      <Card key={i}>
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-6 w-8" />
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-6 w-8" />
            </div>
            <div className="flex-1 space-y-3">
              <Skeleton className="h-6 w-3/4" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-20" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
              <div className="flex gap-4">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-16" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
)