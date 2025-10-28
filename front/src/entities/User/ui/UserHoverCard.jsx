import { useUser, useUserStats } from '@entities/User'
import { getAvatarUrl } from '@shared/lib'
import {
    Avatar, AvatarFallback, AvatarImage, Badge, Button, HoverCard,
    HoverCardContent,
    HoverCardTrigger, Separator, Skeleton
} from '@shared/ui'
import { Award, BookOpen, CalendarDays, Heart, Mail, MessageSquare, Trophy } from 'lucide-react'
import { useNavigate } from 'react-router'

export const UserHoverCard = ({
  userId,
  authorLogin,
  authorName,
  children,
  triggerClassName = ""
}) => {
  const { data: user, isPending: isLoadingUser } = useUser(userId)
  const { data: userStats, isPending: isLoadingStats } = useUserStats(userId)
  const navigate = useNavigate()

  const getInitials = () => {
    if (authorName) {
      return authorName.split(' ').map(n => n[0]).join('').toUpperCase()
    }
    return authorLogin?.[0]?.toUpperCase() || 'U'
  }

  const formatDate = (dateString) => {
    if (!dateString) return null
    const date = new Date(dateString)
    return date.toLocaleDateString('en-EN', {
      year: 'numeric',
      month: 'long'
    })
  }

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'destructive'
      case 'moderator':
        return 'default'
      default:
        return 'secondary'
    }
  }

  const getRoleText = (role) => {
    switch (role) {
      case 'admin':
        return 'Administrator'
      case 'moderator':
        return 'Moderator'
      default:
        return 'User'
    }
  }

  return (
    <HoverCard openDelay={300} closeDelay={150}>
      <HoverCardTrigger asChild>
        <div className={`cursor-pointer ${triggerClassName}`}>
          {children}
        </div>
      </HoverCardTrigger>
      <HoverCardContent className="w-80" side="bottom" align="start">
        {isLoadingUser && !user ? (
          <UserHoverCardSkeleton />
        ) : (
          <div className="space-y-4">
            {/* Header with Avatar and Name */}
            <div className="flex items-start gap-3">
              <Avatar className="h-14 w-14 border-2 border-border">
                <AvatarImage
                  src={getAvatarUrl(user?.avatar)}
                  alt={authorName || authorLogin}
                />
                <AvatarFallback className="text-base font-semibold">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-base font-semibold text-foreground truncate">
                      {user?.full_name || authorName || 'Unknown user'}
                    </h4>
                    <p className="text-sm text-muted-foreground truncate">
                      @{user?.login || authorLogin}
                    </p>
                  </div>
                  {user?.role && (
                    <Badge variant={getRoleColor(user.role)} className="text-xs shrink-0">
                      {getRoleText(user.role)}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            {user?.description && (
              <>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {user.description}
                </p>
                <Separator />
              </>
            )}

            {/* Stats Grid */}
            {!isLoadingStats && (
              <>
                <div className="grid grid-cols-4 gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-blue-500" />
                      <span className="text-sm font-semibold text-foreground">
                        {userStats?.posts_count || user?.posts_count || 0}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">Posts</span>
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5 text-green-500" />
                      <span className="text-sm font-semibold text-foreground">
                        {userStats?.comments_count || user?.comments_count || 0}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">Comments</span>
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5 text-red-500" />
                      <span className="text-sm font-semibold text-foreground">
                        {userStats?.likes_received || 0}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">Likes</span>
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <div className="flex items-center gap-1">
                      <Trophy className="h-3.5 w-3.5 text-yellow-500" />
                      <span className="text-sm font-semibold text-foreground">
                        {user?.rating || 0}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">Rating</span>
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* Additional Info */}
            <div className="space-y-2">
              {user?.email && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
              )}

              {user?.created_at && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                  <span>Joined {formatDate(user.created_at)}</span>
                </div>
              )}

              {/* Badge для активности */}
              {(userStats?.posts_count > 10 || user?.posts_count > 10) && (
                <div className="flex items-center gap-2 text-xs">
                  <Award className="h-3.5 w-3.5 text-yellow-500" />
                  <span className="text-muted-foreground">Active Contributor</span>
                </div>
              )}
            </div>

            {/* Action Button */}
            <Button
              variant="default"
              size="sm"
              className="w-full"
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/users/${userId}`)
              }}
            >
              View Full Profile
            </Button>
          </div>
        )}
      </HoverCardContent>
    </HoverCard>
  )
}

// Скелетон для загрузки
const UserHoverCardSkeleton = () => {
  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Skeleton className="h-14 w-14 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-1">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>

      <Separator />

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-3 w-12" />
          </div>
        ))}
      </div>

      <Separator />

      {/* Additional Info */}
      <div className="space-y-2">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-3 w-32" />
      </div>

      {/* Button */}
      <Skeleton className="h-9 w-full" />
    </div>
  )
}