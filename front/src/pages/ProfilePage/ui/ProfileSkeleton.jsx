export const ProfileSkeleton = () => (
  <div className="container mx-auto p-6 max-w-4xl">
    <div className="grid gap-6">
      {/* Header Skeleton */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-6">
            <Skeleton className="h-32 w-32 rounded-full mx-auto md:mx-0" />
            <div className="flex-1 space-y-4">
              <div className="text-center md:text-left">
                <Skeleton className="h-8 w-48 mx-auto md:mx-0 mb-2" />
                <Skeleton className="h-6 w-32 mx-auto md:mx-0 mb-4" />
                <Skeleton className="h-4 w-full max-w-md mx-auto md:mx-0" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <Skeleton className="h-8 w-8 mb-2" />
              <Skeleton className="h-6 w-16 mb-1" />
              <Skeleton className="h-4 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </div>
)