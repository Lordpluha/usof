import { cn } from '@shared/lib/utils'
import { Button } from '@shared/ui'
import { ArrowDown, ArrowUp } from 'lucide-react'

/**
 * Компонент для отображения и управления рейтингом поста
 */
export const PostRating = ({
  postId,
  likesCount = 0,
  dislikesCount = 0,
  userVote = null, // 'like', 'dislike', или null
  onVote,
  disabled = false,
  isAuthor = false, // Новый пропс для определения автора
  size = "default", // "sm", "default", "lg"
  orientation = "vertical" // "vertical", "horizontal"
}) => {
  const voteScore = likesCount - dislikesCount

  const getTooltip = (voteType) => {
    if (isAuthor) {
      return "You cannot vote for your own post"
    }
    if (disabled) {
      return voteType === 'LIKE' ? 'Increase rating' : 'Decrease rating'
    }
    return voteType === 'LIKE' ? 'Increase rating' : 'Decrease rating'
  }

  const sizeClasses = {
    sm: {
      button: "h-8 w-8",
      icon: "h-4 w-4",
      text: "text-sm"
    },
    default: {
      button: "h-10 w-10",
      icon: "h-5 w-5",
      text: "text-lg"
    },
    lg: {
      button: "h-12 w-12",
      icon: "h-6 w-6",
      text: "text-xl"
    }
  }

  const currentSize = sizeClasses[size]

  const handleVote = (voteType) => {
    if (disabled || !onVote) return
    onVote(postId, voteType, userVote)
  }

  if (orientation === "horizontal") {
    return (
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            currentSize.button,
            "p-0 transition-all duration-200 rounded-lg",
            "hover:bg-orange-100 hover:text-orange-600 dark:hover:bg-orange-900/20",
            userVote === 'LIKE' && "bg-orange-100 text-orange-600 dark:bg-orange-900/30 shadow-sm",
            disabled && "opacity-50 cursor-not-allowed"
          )}
          onClick={() => handleVote('LIKE')}
          disabled={disabled}
          title={getTooltip('LIKE')}
        >
          <ArrowUp className={currentSize.icon} />
        </Button>

        <span className={cn(
          currentSize.text,
          "font-bold px-2 py-1 rounded min-w-[2rem] text-center",
          voteScore > 0 && "text-green-600",
          voteScore < 0 && "text-red-600",
          voteScore === 0 && "text-muted-foreground"
        )}>
          {voteScore > 0 ? `+${voteScore}` : voteScore}
        </span>

        <Button
          variant="ghost"
          size="sm"
          className={cn(
            currentSize.button,
            "p-0 transition-all duration-200 rounded-lg",
            "hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/20",
            userVote === 'DISLIKE' && "bg-red-100 text-red-600 dark:bg-red-900/30 shadow-sm",
            disabled && "opacity-50 cursor-not-allowed"
          )}
          onClick={() => handleVote('DISLIKE')}
          disabled={disabled}
          title={getTooltip('DISLIKE')}
        >
          <ArrowDown className={currentSize.icon} />
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          currentSize.button,
          "p-0 transition-all duration-200 rounded-lg",
          "hover:bg-orange-100 hover:text-orange-600 dark:hover:bg-orange-900/20",
          userVote === 'LIKE' && "bg-orange-100 text-orange-600 dark:bg-orange-900/30 shadow-sm",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onClick={() => handleVote('LIKE')}
        disabled={disabled}
        title={getTooltip('LIKE')}
      >
        <ArrowUp className={currentSize.icon} />
      </Button>

      <span className={cn(
        currentSize.text,
        "font-bold px-2 py-1 rounded min-w-[2rem] text-center",
        voteScore > 0 && "text-green-600",
        voteScore < 0 && "text-red-600",
        voteScore === 0 && "text-muted-foreground"
      )}>
        {voteScore > 0 ? `+${voteScore}` : voteScore}
      </span>

      <Button
        variant="ghost"
        size="sm"
        className={cn(
          currentSize.button,
          "p-0 transition-all duration-200 rounded-lg",
          "hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/20",
          userVote === 'DISLIKE' && "bg-red-100 text-red-600 dark:bg-red-900/30 shadow-sm",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onClick={() => handleVote('DISLIKE')}
        disabled={disabled}
        title={getTooltip('DISLIKE')}
      >
        <ArrowDown className={currentSize.icon} />
      </Button>
    </div>
  )
}