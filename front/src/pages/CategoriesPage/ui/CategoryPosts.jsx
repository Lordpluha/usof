import { useCategoryPosts } from "@entities/Category"
import { PostCard } from "@entities/Post"
import { Card, CardContent, CardHeader, Skeleton } from "@shared/ui"
import { FileText } from "lucide-react"

export const CategoryPosts = ({ categoryId, category }) => {
  const { data: posts, isLoading, error } = useCategoryPosts(categoryId)
  const categoryPosts = posts?.posts || posts || []

  if (isLoading) {
    return (
      <div className="space-y-4">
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
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">
            Error loading category posts
          </p>
        </CardContent>
      </Card>
    )
  }

  if (categoryPosts.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Posts</h3>
          <p className="text-muted-foreground">
            In category "{category?.title}" has no posts yet
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">
          Posts in category "{category?.title}" ({categoryPosts.length})
        </h3>
      </div>
      <div className="grid gap-6">
        {categoryPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  )
}