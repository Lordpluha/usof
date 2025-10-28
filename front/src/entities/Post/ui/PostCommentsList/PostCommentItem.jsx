import { CommentRating, useCommentReplies } from '@entities/Comment'
import { normalizeContent } from '@entities/Post'
import { useAuth } from '@features/Auth'
import { getUserAvatarUrl } from '@shared/lib'
import { Avatar, AvatarFallback, AvatarImage, Button, Card, CardContent, MarkdownViewer } from '@shared/ui'
import {
    Calendar,
    Edit,
    MessageSquare,
    Trash2
} from 'lucide-react'
import { useState } from 'react'
import { PostCommentEditForm } from './PostCommentEditForm'
import { PostCommentReplyForm } from './PostCommentReplyForm'

export const PostCommentItem = ({ comment, onVote, onDelete, postId, depth = 0 }) => {
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [isReplying, setIsReplying] = useState(false)
  const [showReplies, setShowReplies] = useState(false)

  // Загружаем ответы только когда пользователь хочет их увидеть
  const { data: replies = [] } = useCommentReplies(
    comment.id,
    showReplies
  )

  // Используем replies_count из данных комментария
  const repliesCount = comment.replies_count || 0

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))

    if (diffInHours < 1) return 'just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`

    return date.toLocaleDateString('en-EN', {
      day: 'numeric',
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  }

  const getAuthorInitials = () => {
    if (comment.author_name) {
      return comment.author_name.split(' ').map(n => n[0]).join('').toUpperCase()
    }
    return comment.author_login?.[0]?.toUpperCase() || 'U'
  }

  const isOwner = user?.id === comment.author_id
  const isModerator = user?.role === 'moderator' || user?.role === 'admin'
  const canEdit = isOwner || isModerator

  const handleEditSuccess = () => {
    setIsEditing(false)
  }

  const handleReplySuccess = () => {
    setIsReplying(false)
    setShowReplies(true) // Показываем replies после успешного ответа
  }

  const handleToggleReplies = () => {
    setShowReplies(!showReplies)
  }

  // Ограничиваем глубину вложенности до 5 уровней
  const maxDepth = 5
  const canReply = depth < maxDepth

  return (
    <div className={depth > 0 ? 'ml-8 mt-3' : ''}>
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-3">
            <Avatar className="h-10 w-10 flex-shrink-0">
              <AvatarImage
                src={getUserAvatarUrl({ id: comment.author_id, avatar: comment.author_avatar })}
                alt={comment.author_name || comment.author_login}
              />
              <AvatarFallback className="text-sm font-semibold">
                {getAuthorInitials()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold text-sm truncate">
                    {comment.author_name || comment.author_login}
                  </span>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(comment.publish_date)}</span>
                  </div>
                </div>

                {canEdit && !isEditing && (
                  <div className="flex gap-1 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2"
                      onClick={() => setIsEditing(true)}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    {isOwner && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-destructive hover:text-destructive"
                        onClick={() => onDelete?.(comment.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {isEditing ? (
                <PostCommentEditForm
                  comment={comment}
                  onCancel={() => setIsEditing(false)}
                  onSuccess={handleEditSuccess}
                />
              ) : (
                <>
                  <div className="mb-3">
                    <MarkdownViewer
                      markdown={normalizeContent(comment.content)}
                      className="text-sm"
                    />
                  </div>

                  {/* Кнопка Reply */}
                  {canReply && user && !isReplying && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => setIsReplying(true)}
                    >
                      <MessageSquare className="h-3 w-3 mr-1" />
                      Reply
                    </Button>
                  )}

                  {/* Кнопка показа ответов */}
                  {repliesCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs ml-2"
                      onClick={handleToggleReplies}
                    >
                      {showReplies ? 'Hide' : 'Show'} {repliesCount} {repliesCount === 1 ? 'reply' : 'replies'}
                    </Button>
                  )}
                </>
              )}
            </div>

            {/* Выносим рейтинг в отдельную колонку */}
            {!isEditing && (
              <div className="flex-shrink-0">
                <CommentRating
                  commentId={comment.id}
                  likesCount={comment.likes_count || 0}
                  dislikesCount={comment.dislikes_count || 0}
                  userVote={comment.user_vote}
                  onVote={onVote}
                  disabled={!user || isOwner}
                  isOwner={isOwner}
                  size="sm"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Форма ответа */}
      {isReplying && (
        <div className="ml-8 mt-3">
          <PostCommentReplyForm
            postId={postId}
            parentCommentId={comment.id}
            onCancel={() => setIsReplying(false)}
            onSuccess={handleReplySuccess}
          />
        </div>
      )}

      {/* Рекурсивно отображаем ответы */}
      {showReplies && replies.length > 0 && (
        <div className="mt-3">
          {replies.map((reply) => (
            <PostCommentItem
              key={reply.id}
              comment={reply}
              onVote={onVote}
              onDelete={onDelete}
              postId={postId}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  )
}