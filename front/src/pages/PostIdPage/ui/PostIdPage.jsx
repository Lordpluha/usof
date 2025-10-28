import { ROUTES } from '@app/routes'
import { extractTextContent, PostCommentsList, PostRating, usePost, usePostCategories, usePostComments, usePostVote } from '@entities/Post'
import { UserHoverCard } from '@entities/User'
import { useAuth } from '@features/Auth'
import { useDeletePost } from '@features/EditPost'
import { getUserAvatarUrl } from '@shared/lib'
import { Avatar, AvatarFallback, AvatarImage, Badge, Button, Card, CardContent, CardHeader, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, MarkdownViewer, Separator, Skeleton } from '@shared/ui'
import {
    ArrowLeft,
    Bookmark,
    BookmarkCheck,
    Calendar,
    Edit,
    Share2,
    Trash2
} from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

const PostSkeleton = () => (
  <div className="space-y-6">
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex items-start gap-4">
          <div className="flex flex-col items-center gap-2">
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-6 w-8" />
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-6 w-8" />
          </div>
          <div className="flex-1 space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-20" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        </div>
      </CardHeader>
    </Card>
  </div>
)

export const PostIdPage = () => {
  const { postId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(false)

  const { data: post, isLoading: isLoadingPost, error: postError } = usePost(postId)
  const { data: comments, isLoading: isLoadingComments, error: commentsError } = usePostComments(postId)
  const { categories, isLoadingCategories } = usePostCategories(postId)
  const { handleVote } = usePostVote()
  const deletePostMutation = useDeletePost()

  if (isLoadingPost) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <PostSkeleton />
      </div>
    )
  }

  if (postError || !post) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-semibold mb-2">Post not found</h2>
            <p className="text-muted-foreground mb-4">
              Requested post not found or has been deleted
            </p>
            <Button onClick={() => navigate(ROUTES.POSTS.INDEX)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to feed
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const {
    title,
    content,
    author_login,
    author_name,
    author_id,
    publish_date,
    likes_count = 0,
    dislikes_count = 0,
    status
  } = post

  const isAuthor = user?.id === author_id
  const isModerator = user?.role === 'moderator' || user?.role === 'admin'
  const canEdit = isAuthor || isModerator

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-EN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getAuthorInitials = () => {
    if (author_name) {
      return author_name.split(' ').map(n => n[0]).join('').toUpperCase()
    }
    return author_login?.[0]?.toUpperCase() || 'U'
  }

  const handleShare = async () => {
    const textContent = extractTextContent(content)
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: textContent.substring(0, 100) + '...',
          url: window.location.href,
        })
      } catch {
        // Пользователь отменил шаринг
      }
    } else {
      // Fallback: копируем URL в буфер обмена
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Link has been copied to clipboard!')
    }
  }

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked)
    toast.success(isBookmarked ? 'Removed from bookmarks' : 'Added to bookmarks')
  }

  const handleEdit = () => {
    navigate(`/posts/${postId}/edit`)
  }

  const handleDelete = () => {
    setShowDeleteDialog(true)
  }

  const confirmDelete = async () => {
    try {
      await deletePostMutation.mutateAsync(postId)
      toast.success('Post deleted successfully!')
      navigate(ROUTES.POSTS.INDEX)
    } catch (error) {
      toast.error(error.message || 'Error deleting post')
    }
    setShowDeleteDialog(false)
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="space-y-6">
        {/* Кнопка назад */}
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        {/* Основной контент поста */}
        <Card>
          <CardHeader className="space-y-4">
            <div className="flex items-start gap-4">
              {/* Система голосования */}
              <PostRating
                postId={postId}
                likesCount={likes_count}
                dislikesCount={dislikes_count}
                userVote={post.user_vote}
                onVote={handleVote}
                disabled={!user || isAuthor}
                isAuthor={isAuthor}
                size="lg"
              />

              {/* Основной контент */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h1 className="text-3xl font-bold text-foreground leading-tight">
                    {title}
                  </h1>

                  {/* Действия */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleShare}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>

                    {user && !isAuthor && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleBookmark}
                        className={isBookmarked ? 'text-blue-600' : ''}
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="h-4 w-4" />
                        ) : (
                          <Bookmark className="h-4 w-4" />
                        )}
                      </Button>
                    )}

                    {canEdit && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleEdit}
                          className="hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        {isAuthor && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleDelete}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Categories */}
                <div className="mb-4">
                  {isLoadingCategories ? (
                    <div className="flex gap-2">
                      <Skeleton className="h-6 w-16" />
                      <Skeleton className="h-6 w-20" />
                    </div>
                  ) : categories?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {categories.map((category) => (
                        <Badge
                          key={category.id}
                          variant="secondary"
                          className="hover:bg-secondary/80 cursor-pointer transition-colors"
                        >
                          {category.title}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </div>

                {/* Content поста */}
                <div className="mb-6">
                  <div className="prose prose-base dark:prose-invert max-w-none [&_.markdown-viewer]:text-base">
                    <MarkdownViewer markdown={extractTextContent(content)} />
                  </div>
                </div>

                {/* Мета-информация */}
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDate(publish_date)}</span>
                    </div>

                    {status && status !== 'active' && (
                      <Badge variant="outline" className="text-xs">
                        {status}
                      </Badge>
                    )}
                  </div>

                  {/* Автор */}
                  <UserHoverCard
                    userId={author_id}
                    authorLogin={author_login}
                    authorName={author_name}
                    triggerClassName="transition-colors hover:text-foreground"
                  >
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={getUserAvatarUrl({ id: author_id, avatar: post?.author_avatar })} />
                        <AvatarFallback className="text-sm">
                          {getAuthorInitials()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-right">
                        <div className="font-medium text-foreground">
                          {author_name || author_login}
                        </div>
                        <div className="text-xs">
                          Author
                        </div>
                      </div>
                    </div>
                  </UserHoverCard>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Separator />

        {/* Секция комментариев */}
        <PostCommentsList
          postId={postId}
          comments={comments}
          isLoading={isLoadingComments}
          error={commentsError}
        />
      </div>

      {/* Диалог подтверждения удаления */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete post?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. Post and all its comments will be permanently deleted.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={deletePostMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deletePostMutation.isPending}
            >
              {deletePostMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
