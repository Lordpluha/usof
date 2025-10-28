import { PostCard, useFavoritePost, usePostVote, useUserFavorites } from '@entities/Post'
import { useUserPosts, useUserProfile, useUserStats } from '@entities/User'
import { useAuth } from '@features/Auth'
import { getAvatarUrl } from '@shared/lib'
import { Avatar, AvatarFallback, AvatarImage, Badge, Button, Card, CardContent, CardHeader, Separator, Skeleton } from '@shared/ui'
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  FileText,
  Heart,
  Mail,
  MessageSquare,
  Trophy
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { UserProfileSkeleton } from './UserProfileSkeleton'

export const UserProfilePage = () => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const { user: currentUser } = useAuth()

  const { data: user, isLoading: isLoadingUser, error: userError } = useUserProfile(userId)
  const { data: userStats } = useUserStats(userId)
  const { data: posts, isLoading: isLoadingPosts, error: postsError } = useUserPosts(userId)

  // Избранное
  const { handleVote } = usePostVote()
  const { addToFavorites, removeFromFavorites } = useFavoritePost()
  const [favorites, setFavorites] = useState(new Set())
  const { data: favoritesData } = useUserFavorites(1, 100)

  useEffect(() => {
    if (favoritesData?.posts) {
      const favoriteIds = new Set(favoritesData.posts.map(post => post.id))
      setFavorites(favoriteIds)
    }
  }, [favoritesData])

  const handleBookmark = async (postId) => {
    if (!currentUser) {
      toast.error('Войдите в систему для закладок')
      return
    }

    try {
      if (favorites.has(postId)) {
        await removeFromFavorites(postId)
        setFavorites(prev => {
          const newSet = new Set(prev)
          newSet.delete(postId)
          return newSet
        })
        toast.success('Removed from favorites')
      } else {
        await addToFavorites(postId)
        setFavorites(prev => new Set(prev).add(postId))
        toast.success('Added to favorites')
      }
    } catch (error) {
      toast.error(error.message || 'Error with favorites')
    }
  }

  const handleComment = (post) => {
    navigate(`/posts/${post.id}`)
  }

  if (isLoadingUser) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <UserProfileSkeleton />
      </div>
    )
  }

  if (userError || !user) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-semibold mb-2">User not found</h2>
            <p className="text-muted-foreground mb-4">
              The requested user does not exist
            </p>
            <Button onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-EN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getInitials = () => {
    if (user.full_name) {
      return user.full_name.split(' ').map(n => n[0]).join('').toUpperCase()
    }
    return user.login?.[0]?.toUpperCase() || 'U'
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

  const userPosts = posts?.posts || posts || []
  const stats = userStats || {
    posts_count: userPosts.length,
    comments_count: 0,
    likes_received: 0,
    rating: user?.rating || 0
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl">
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

        {/* Cover + Profile Card */}
        <Card className="overflow-hidden">
          <CardContent className="px-6 pb-6 pt-6">
            {/* Avatar + Name Section */}
            <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-6">
              <div className="flex flex-col md:flex-row md:items-end gap-4">
                <Avatar className="h-32 w-32 border-4 border-background shadow-xl">
                  <AvatarImage
                    src={getAvatarUrl(user.avatar)}
                    alt={user.full_name || user.login}
                  />
                  <AvatarFallback className="text-3xl font-bold">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>

                <div className="space-y-2 mb-2">
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold text-foreground">
                      {user.full_name || user.login}
                    </h1>
                    <Badge variant={getRoleColor(user.role)}>
                      {getRoleText(user.role)}
                    </Badge>
                  </div>
                  <p className="text-lg text-muted-foreground">
                    @{user.login}
                  </p>
                </div>
              </div>
            </div>

            {/* Description */}
            {user.description && (
              <div className="mb-6">
                <p className="text-muted-foreground leading-relaxed">
                  {user.description}
                </p>
              </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-950">
                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.posts_count}</p>
                  <p className="text-sm text-muted-foreground">Posts</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-950">
                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.comments_count}</p>
                  <p className="text-sm text-muted-foreground">Comments</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-950">
                <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
                  <Heart className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.likes_received}</p>
                  <p className="text-sm text-muted-foreground">Likes</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-yellow-50 dark:bg-yellow-950">
                <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                  <Trophy className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.rating}</p>
                  <p className="text-sm text-muted-foreground">Rating</p>
                </div>
              </div>
            </div>

            <Separator className="my-6" />

            {/* Additional Info */}
            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>Joined {formatDate(user.created_at)}</span>
              </div>

              {user.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>{user.email}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Контент пользователя */}
        <Card>
          <CardContent className="p-6">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center gap-2 pb-4 border-b">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-xl font-semibold">Posts</h2>
                <Badge variant="secondary" className="ml-2">
                  {userPosts.length}
                </Badge>
              </div>

              {/* Posts Content */}
              {isLoadingPosts ? (
                <div className="grid gap-4">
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
              ) : postsError ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium mb-1">Error loading posts</p>
                  <p className="text-sm text-muted-foreground">
                    Please try again later
                  </p>
                </div>
              ) : userPosts.length > 0 ? (
                <div className="grid gap-4">
                  {userPosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      currentUserId={currentUser?.id}
                      showActions={true}
                      onVote={handleVote}
                      onComment={handleComment}
                      onBookmark={handleBookmark}
                      isBookmarked={favorites.has(post.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No Posts Yet</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                    {currentUser?.id === userId
                      ? "You haven't created any posts yet. Start sharing your knowledge!"
                      : `${user.full_name || user.login} hasn't created any posts yet.`
                    }
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}