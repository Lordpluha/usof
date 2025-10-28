import { cn } from '@shared/lib'
import { Button } from '@shared/ui'
import { ChevronDown, ChevronUp } from 'lucide-react'

/**
 * Компонент рейтинга для комментариев
 */
export const CommentRating = ({
  commentId,
  likesCount = 0,
  dislikesCount = 0,
  userVote = null, // 'LIKE', 'DISLIKE' or null
  onVote,
  disabled = false,
  isOwner = false,
  size = 'default',
  className = ''
}) => {
  const isSmall = size === 'sm'
  const rating = likesCount - dislikesCount

  const handleVote = (type) => {
    if (disabled || !onVote) return

    // Если пользователь кликнул на уже активную кнопку - убираем голос
    if (userVote === type) {
      onVote({ commentId, type, isRemoving: true })
    } else {
      // Иначе ставим новый голос
      onVote({ commentId, type, isRemoving: false })
    }
  }

  const getTooltip = (action) => {
    if (isOwner) return "You can't vote on your own comment"
    if (disabled) return `Login to ${action}`
    return action.charAt(0).toUpperCase() + action.slice(1)
  }

  return (
    <div className={cn(
      'flex flex-col items-center',
      isSmall ? 'gap-0.5' : 'gap-1',
      className
    )}>
      {/* Кнопка лайка */}
      <Button
        variant="ghost"
        size={isSmall ? 'sm' : 'default'}
        className={cn(
          'transition-colors',
          isSmall ? 'p-1 h-7 w-7' : 'p-1 h-auto',
          'hover:bg-green-50',
          userVote === 'LIKE' && 'text-green-600 bg-green-50',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        onClick={() => handleVote('LIKE')}
        disabled={disabled}
        title={getTooltip('like')}
      >
        <ChevronUp className={cn(
          'transition-colors',
          userVote === 'LIKE' && 'text-green-600',
          isSmall ? 'h-3 w-3' : 'h-4 w-4'
        )} />
      </Button>

      {/* Счетчик рейтинга */}
      <span className={cn(
        'font-medium select-none',
        rating > 0 && 'text-green-600',
        rating < 0 && 'text-red-600',
        rating === 0 && 'text-muted-foreground',
        isSmall ? 'text-xs' : 'text-sm'
      )}>
        {rating > 0 ? `+${rating}` : rating}
      </span>

      {/* Кнопка дизлайка */}
      <Button
        variant="ghost"
        size={isSmall ? 'sm' : 'default'}
        className={cn(
          'transition-colors',
          isSmall ? 'p-1 h-7 w-7' : 'p-1 h-auto',
          'hover:bg-red-50',
          userVote === 'DISLIKE' && 'text-red-600 bg-red-50',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        onClick={() => handleVote('DISLIKE')}
        disabled={disabled}
        title={getTooltip('dislike')}
      >
        <ChevronDown className={cn(
          'transition-colors',
          userVote === 'DISLIKE' && 'text-red-600',
          isSmall ? 'h-3 w-3' : 'h-4 w-4'
        )} />
      </Button>

      {/* Показываем отдельные счетчики в режиме отладки */}
      {import.meta.env.DEV && (
        <div className="text-xs text-muted-foreground mt-1">
          ↑{likesCount} ↓{dislikesCount}
        </div>
      )}
    </div>
  )
}