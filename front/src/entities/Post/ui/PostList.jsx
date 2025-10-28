import { Alert, AlertDescription, Skeleton } from '@shared/ui'
import { AlertTriangle } from 'lucide-react'
import { usePostVote } from '../hooks/usePostVote'
import { PostCard } from './PostCard'
import { PostSkeleton } from './PostSkeleton'

export const PostList = ({
  posts = [],
  isLoading = false,
  error = null,
  currentUserId,
  getUserVote = () => null, // функция для получения голоса пользователя по posту
  getIsBookmarked = () => false, // функция для проверки, добавлен ли пост в закладки
  onPostClick,
  onEdit,
  onDelete,
  onBookmark,
  compact = false,
  showActions = true
}) => {
  const { handleVote } = usePostVote()

  const handleComment = (post) => {
    if (onPostClick) {
      onPostClick(post)
    } else {
      // Перенаправляем на страницу поста по умолчанию
      window.location.href = `/posts/${post.id}`
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <PostSkeleton key={index} compact={compact} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          An error occurred while loading posts: {error.message}
        </AlertDescription>
      </Alert>
    )
  }

  if (!posts.length) {
    return (
      <div className="text-center py-12">
        <div className="text-muted-foreground text-lg">
          There are no posts yet
        </div>
        <div className="text-muted-foreground text-sm mt-2">
          Be the first to create and share interesting content!
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          currentUserId={currentUserId}
          userVote={getUserVote(post)}
          isBookmarked={getIsBookmarked(post)}
          onVote={handleVote}
          onComment={handleComment}
          onEdit={onEdit}
          onDelete={onDelete}
          onBookmark={onBookmark}
          compact={compact}
          showActions={showActions}
        />
      ))}
    </div>
  )
}