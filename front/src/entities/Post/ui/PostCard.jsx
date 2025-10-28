import { useAuth } from '@features/Auth'
import { cn, getUserAvatarUrl } from '@shared/lib'
import { Avatar, AvatarFallback, AvatarImage, Badge, Button, Card, CardHeader, MarkdownViewer, Skeleton } from '@shared/ui'
import {
  Bookmark,
  Calendar,
  Edit,
  MessageSquare
} from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { UserHoverCard } from '../../User/ui/UserHoverCard'
import { usePostCategories } from '../hooks'
import { extractTextContent } from '../lib'
import { PostRating } from './PostRating'

export const PostCard = ({
  post,
  onVote,
  onComment,
  onEdit,
  onDelete,
  onBookmark,
  currentUserId,
  userVote, // 'like', 'dislike', or null
  isBookmarked = false,
  showActions = true,
  compact = false,
  onClick // Новый пропс для обработки клика по карточке
}) => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { categories, isLoadingCategories } = usePostCategories(post?.id)

  if (!post) return null

  const {
    id,
    title,
    content,
    author_login,
    author_name,
    publish_date,
    likes_count = 0,
    dislikes_count = 0,
    comments_count = 0,
    author_id,
    status
  } = post

  const isAuthor = currentUserId === author_id
  const isModerator = user?.role === 'moderator' || user?.role === 'admin'
  const canEdit = isAuthor || isModerator

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date'

    const date = new Date(dateString)

    // Проверяем валидность даты
    if (isNaN(date.getTime())) return 'Unknown date'

    const now = new Date()
    const diffInMinutes = Math.floor((now - date) / (1000 * 60))
    const diffInHours = Math.floor(diffInMinutes / 60)
    const diffInDays = Math.floor(diffInHours / 24)

    if (diffInMinutes < 1) return 'just now'
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInDays < 7) return `${diffInDays}d ago`

    return date.toLocaleDateString('en-EN', {
      day: 'numeric',
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  }

  const handleCardClick = (e) => {
    // Не обрабатываем клик если клик по кнопке или интерактивному элементу
    if (e.target.closest('button') || e.target.closest('a')) {
      return
    }

    if (onClick) {
      onClick(post)
    } else {
      navigate(`/posts/${id}`)
    }
  }

  return (
    <Card
      className={cn(
        "w-full transition-all duration-200 hover:shadow-md cursor-pointer",
        compact && "px-2 py-1"
      )}
      onClick={handleCardClick}
    >
      <CardHeader className={cn("pb-3", compact && "pb-2 pt-2")}>
        <div className="flex items-start justify-between gap-4">
          {/* Vote section - используем компонент PostRating */}
          <PostRating
            postId={id}
            likesCount={likes_count}
            dislikesCount={dislikes_count}
            userVote={userVote}
            onVote={onVote}
            disabled={!showActions || isAuthor}
            isAuthor={isAuthor}
            size={compact ? "sm" : "default"}
          />

          {/* Main content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-3">
              <h3 className={cn(
                "font-semibold text-foreground leading-tight hover:text-primary transition-colors",
                compact ? "text-base" : "text-lg"
              )}>
                {title}
              </h3>

              {/* Actions for author or moderator */}
              {showActions && canEdit && (
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600"
                    onClick={() => onEdit?.(post)}
                    title="Edit"
                  >
                    <Link to={`/posts/${id}/edit`}><Edit className="h-4 w-4" /></Link>
                  </Button>

                  {showActions && (
                    <>
                      {!isAuthor && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onBookmark?.(id)}
                          className={cn(
                            "text-muted-foreground hover:text-foreground hover:bg-accent",
                            isBookmarked && "text-blue-600 hover:text-blue-700"
                          )}
                          title={isBookmarked ? "Убрать из закладок" : "Добавить в закладки"}
                        >
                          <Bookmark className={cn("h-4 w-4", isBookmarked && "fill-current")} />
                        </Button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Categories - улучшенное отображение */}
            <div className="mb-3">
              {isLoadingCategories ? (
                <div className="flex gap-1">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
              ) : categories?.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {categories.map((category) => (
                    <Badge
                      key={category.id}
                      variant="secondary"
                      className="text-xs px-2 py-1 hover:bg-secondary/80 cursor-pointer transition-colors"
                      title={category.description}
                      onClick={(e) => {
                        e.stopPropagation()
                        navigate(`/posts?category=${category.id}`)
                      }}
                    >
                      {category.title}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Content preview */}
            <div className={cn(
              "text-muted-foreground mb-4 overflow-hidden relative",
              compact ? "line-clamp-2" : "line-clamp-3"
            )}>
              <div className="[&_.markdown-viewer]:text-sm [&_p]:my-0 [&_h1]:text-base [&_h2]:text-base [&_h3]:text-sm [&_h4]:text-sm [&_h5]:text-sm [&_h6]:text-sm [&_*]:my-0">
                <MarkdownViewer markdown={extractTextContent(content)} />
              </div>
            </div>

            {/* Stats and author */}
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer">
                  <MessageSquare className="h-4 w-4" />
                  <span>{comments_count} {comments_count === 1 ? 'reply' : comments_count < 5 ? 'replies' : 'replies'}</span>
                </div>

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

              {/* Author info with hover card */}
              <UserHoverCard
                userId={author_id}
                authorLogin={author_login}
                authorName={author_name}
                triggerClassName="transition-colors hover:text-foreground"
              >
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={getUserAvatarUrl({ id: author_id, avatar: post.author_avatar })} />
                    <AvatarFallback className="text-xs">
                      {author_login?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">
                    {author_name || author_login}
                  </span>
                </div>
              </UserHoverCard>
            </div>
          </div>
        </div>
      </CardHeader>
    </Card>
  )
}
