import { PostCard, useFavoritePost, usePostVote, useUserFavorites } from '@entities/Post'
import { useAuth } from '@features/Auth'
import { Button, Card, CardContent } from '@shared/ui'
import { Bookmark, Heart, Loader2, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'

export const FavoritesPage = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [page] = useState(1)
  const { handleVote } = usePostVote()
  const { removeFromFavorites } = useFavoritePost()

  const {
    data: favoritesData,
    isLoading,
    error,
    refetch
  } = useUserFavorites(page, 10)

  const posts = favoritesData?.posts || []
  const pagination = favoritesData?.pagination

  // Если пользователь не авторизован, перенаправляем на страницу входа
  if (!user) {
    navigate('/login')
    return null
  }

  const handleRefresh = () => {
    refetch()
  }

  const handleComment = (post) => {
    navigate(`/posts/${post.id}`)
  }

  const handleRemoveFromFavorites = async (postId) => {
    try {
      await removeFromFavorites(postId)
      toast.success('Removed from favorites')
      refetch()
    } catch (error) {
      toast.error(error.message || 'Error removing from favorites')
    }
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
              <Bookmark className="h-8 w-8 text-blue-600" />
              My Favorites
            </h1>
            <p className="text-muted-foreground">
              Posts you've saved for later
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : error ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="mx-auto w-24 h-24 mb-4 bg-destructive/10 rounded-full flex items-center justify-center">
                <RefreshCw className="h-12 w-12 text-destructive" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Loading Error
              </h3>
              <p className="text-muted-foreground mb-4">
                Could not load favorites. Please try refreshing the page.
              </p>
              <Button onClick={handleRefresh} disabled={isLoading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Try Again
              </Button>
            </CardContent>
          </Card>
        ) : posts.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="mx-auto w-24 h-24 mb-4 bg-blue-50 rounded-full flex items-center justify-center">
                <Bookmark className="h-12 w-12 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                No favorites yet
              </h3>
              <p className="text-muted-foreground mb-4">
                Start saving posts you want to read later by clicking the bookmark icon
              </p>
              <Button onClick={() => navigate('/posts')}>
                <Heart className="h-4 w-4 mr-2" />
                Browse Posts
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  currentUserId={user?.id}
                  showActions={true}
                  onVote={handleVote}
                  onComment={handleComment}
                  onBookmark={handleRemoveFromFavorites}
                  isBookmarked={true}
                />
              ))}
            </div>

            {/* Pagination info */}
            {pagination && pagination.totalPages > 1 && (
              <Card>
                <CardContent className="p-4 text-center text-sm text-muted-foreground">
                  Page {pagination.page} of {pagination.totalPages} • Total: {pagination.total} posts
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
