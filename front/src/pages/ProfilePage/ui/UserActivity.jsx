import { PostCard } from '@entities/Post'
import { useUserComments, useUserLikedPosts, useUserPosts } from '@entities/User'
import { CreatePostButton } from '@features/CreatePost'
import { Avatar, AvatarFallback, AvatarImage, Badge, Card, CardContent, Skeleton } from '@shared/ui'
import {
  BookOpen,
  Calendar,
  Heart,
  MessageSquare,
  ThumbsUp
} from 'lucide-react'

const ActivitySkeleton = () => (
  <div className="space-y-4">
    {[...Array(3)].map((_, i) => (
      <Card key={i}>
        <CardContent className="p-4">
          <div className="flex gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
)

const EmptyState = ({ icon, title, description, action }) => {
  const IconComponent = icon
  return (
    <Card>
      <CardContent className="p-8 text-center">
        <IconComponent className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-muted-foreground mb-4">{description}</p>
        {action}
      </CardContent>
    </Card>
  )
}

export const UserPosts = ({ userId }) => {
  const { data, isLoading, error } = useUserPosts(userId, {
    limit: 10,
    sortBy: 'date'
  })

  if (isLoading) {
    return <ActivitySkeleton />
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive">Loading Error posts: {error.message}</p>
      </div>
    )
  }

  const posts = data?.posts || []

  if (posts.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="There are no posts yet"
        description="Create your first post to share ideas with the community"
        action={<CreatePostButton />}
      />
    )
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          showActions={false}
          compact={true}
        />
      ))}
    </div>
  )
}

export const UserComments = ({ userId }) => {
  const { data, isLoading, error } = useUserComments(userId, {
    limit: 10
  })

  if (isLoading) {
    return <ActivitySkeleton />
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive">Loading Error commets: {error.message}</p>
      </div>
    )
  }

  const comments = data?.comments || []

  if (comments.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="There are no comments yet"
        description="Leave comments on other users' posts"
      />
    )
  }

  return (
    <div className="space-y-4">
      {comments.map((comment) => (
        <Card key={comment.id}>
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={comment.post_author_avatar} />
                  <AvatarFallback>
                    {comment.post_author_login?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">
                    Post comments "{comment.post_title}"
                  </p>
                  <p className="mt-2">{comment.content}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(comment.created_at).toLocaleDateString('en-EN')}</span>
                </div>
                <div className="flex items-center gap-1">
                  <ThumbsUp className="h-4 w-4" />
                  <span>{(comment.likes_count || 0) - (comment.dislikes_count || 0)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export const UserLikedPosts = ({ userId }) => {
  const { data, isLoading, error } = useUserLikedPosts(userId, {
    limit: 10
  })

  if (isLoading) {
    return <ActivitySkeleton />
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive">Loading error liked posts: {error.message}</p>
      </div>
    )
  }

  const likedPosts = data?.posts || []

  if (likedPosts.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="No liked posts yet"
        description="Like interesting posts to see them here"
      />
    )
  }

  return (
    <div className="space-y-4">
      {likedPosts.map((post) => (
        <Card key={post.id}>
          <CardContent className="p-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-lg">{post.title}</h3>
                <Badge variant="outline">@{post.author_login}</Badge>
              </div>
              <p className="text-muted-foreground line-clamp-3">
                {post.content}
              </p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(post.liked_at).toLocaleDateString('en-EN')}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Heart className="h-4 w-4 text-red-500 fill-current" />
                  <span>Liked</span>
                </div>
                <div className="flex items-center gap-1">
                  <ThumbsUp className="h-4 w-4" />
                  <span>{(post.likes_count || 0) - (post.dislikes_count || 0)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-4 w-4" />
                  <span>{post.comments_count || 0}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}