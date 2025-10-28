import { Card, CardHeader, Skeleton } from '@shared/ui'

export const UserProfileSkeleton = () => (
  <div className="space-y-6">
    <Card>
      <CardHeader className="text-center space-y-4">
        <Skeleton className="h-24 w-24 rounded-full mx-auto" />
        <div className="space-y-2">
          <Skeleton className="h-8 w-48 mx-auto" />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </CardHeader>
    </Card>
    <div className="grid gap-4">
      {[1, 2, 3].map(i => (
        <Card key={i}>
          <CardHeader className="space-y-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardHeader>
        </Card>
      ))}
    </div>
  </div>
)