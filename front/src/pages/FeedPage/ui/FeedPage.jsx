import { PostCard, useFavoritePost, usePosts, usePostVote, useUserFavorites } from '@entities/Post'
import { useAuth } from '@features/Auth'
import { useDebounce } from '@shared/hooks'
import { Badge, Button, Card, CardContent, Input } from '@shared/ui'
import {
  ArrowDownAZ,
  Clock,
  Filter,
  Heart,
  RefreshCw,
  Search,
  TrendingUp,
  X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { FeedSkeleton } from './FeedSkeleton'
import { PostFiltersDialog } from './PostFiltersDialog'

export const FeedPage = () => {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const [sortBy, setSortBy] = useState('date')
  const [filters, setFilters] = useState({})
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { handleVote } = usePostVote()
  const { addToFavorites, removeFromFavorites } = useFavoritePost()
  const [favorites, setFavorites] = useState(new Set())

  // Debounce поискового запроса для оптимизации
  const debouncedSearchQuery = useDebounce(searchQuery, 500)

  // Загружаем избранные посты пользователя
  const { data: favoritesData } = useUserFavorites(1, 100) // Загружаем больше для кэширования

  // Обновляем Set избранных при загрузке данных
  useEffect(() => {
    if (favoritesData?.posts) {
      const favoriteIds = new Set(favoritesData.posts.map(post => post.id))
      setFavorites(favoriteIds)
    }
  }, [favoritesData])

  // Получаем параметр category из URL
  const categoryParam = searchParams.get('category')

  // Формируем опции для запроса
  const queryOptions = {
    sortBy,
    status: 'active', // Показываем только активные посты на главной странице
    ...filters
  }
  if (categoryParam) {
    // Бэкенд ожидает параметр 'categories', а не 'category'
    queryOptions.categories = categoryParam
  }
  if (debouncedSearchQuery.trim()) {
    queryOptions.title = debouncedSearchQuery.trim()
  }

  const {
    data: postsData,
    isLoading,
    error,
    refetch
  } = usePosts(1, 10, queryOptions)

  const posts = postsData?.posts || []

  const handleRefresh = () => {
    refetch()
  }

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters)
  }

  const handleClearSearch = () => {
    setSearchQuery('')
  }

  const hasActiveFilters = Object.keys(filters).length > 0 || searchQuery.trim().length > 0

  const handleComment = (post) => {
    console.log('Navigate to post:', post)
    if (!user) {
      toast.error('Enter the system to comment')
      return
    }
  }

  const handleBookmark = async (postId) => {
    if (!user) {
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

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="space-y-6">
        {/* Title и фильтры */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Posts feed
              {categoryParam && (
                <span className="text-lg font-normal text-muted-foreground ml-2">
                  - Category {categoryParam}
                </span>
              )}
            </h1>
            <p className="text-muted-foreground">
              {categoryParam
                ? `Posts from category ${categoryParam}`
                : 'Recent community discussions'
              }
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>

            <Button
              variant={Object.keys(filters).length > 0 ? "default" : "outline"}
              size="sm"
              onClick={() => setIsFilterDialogOpen(true)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
              {Object.keys(filters).length > 0 && (
                <span className="ml-2 px-1.5 py-0.5 text-xs bg-background/20 rounded">
                  {Object.keys(filters).length}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by post title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10"
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                  onClick={handleClearSearch}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Sort */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">Sort:</span>
              <div className="flex gap-2">
                <Button
                  variant={sortBy === 'date' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('date')}
                >
                  <Clock className="h-4 w-4 mr-2" />
                  New
                </Button>
                <Button
                  variant={sortBy === 'rating' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('rating')}
                >
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Popular
                </Button>
                <Button
                  variant={sortBy === 'title' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortBy('title')}
                >
                  <ArrowDownAZ className="h-4 w-4 mr-2" />
                  By Alphabet
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium">Active filters:</span>
                  {searchQuery && (
                    <Badge variant="secondary" className="gap-1">
                      Search: "{searchQuery}"
                      <button
                        onClick={handleClearSearch}
                        className="ml-1 hover:bg-background/20 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {filters.categories && (
                    <Badge variant="secondary" className="gap-1">
                      Categories: {filters.categories.split(',').length}
                      <button
                        onClick={() => {
                          const newFilters = { ...filters }
                          delete newFilters.categories
                          setFilters(newFilters)
                        }}
                        className="ml-1 hover:bg-background/20 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {filters.dateFrom && (
                    <Badge variant="secondary" className="gap-1">
                      From: {new Date(filters.dateFrom).toLocaleDateString()}
                      <button
                        onClick={() => {
                          const newFilters = { ...filters }
                          delete newFilters.dateFrom
                          setFilters(newFilters)
                        }}
                        className="ml-1 hover:bg-background/20 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                  {filters.dateTo && (
                    <Badge variant="secondary" className="gap-1">
                      To: {new Date(filters.dateTo).toLocaleDateString()}
                      <button
                        onClick={() => {
                          const newFilters = { ...filters }
                          delete newFilters.dateTo
                          setFilters(newFilters)
                        }}
                        className="ml-1 hover:bg-background/20 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFilters({})
                    setSearchQuery('')
                  }}
                >
                  Clear all
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Feed posts */}
        {isLoading ? (
          <FeedSkeleton />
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
                Could not load the feed of posts. Please try refreshing the page.
              </p>
              <Button onClick={handleRefresh} disabled={isLoading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Try Again
              </Button>
            </CardContent>
          </Card>
        ) : posts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="mx-auto w-24 h-24 mb-4 bg-muted rounded-full flex items-center justify-center">
                <Heart className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                There are no posts yet
              </h3>
              <p className="text-muted-foreground mb-4">
                Be the first to share interesting content with the community
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUserId={user?.id}
                showActions={true}
                onVote={handleVote}
                onComment={handleComment}
                onBookmark={handleBookmark}
                isBookmarked={favorites.has(post.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Filter Dialog */}
      <PostFiltersDialog
        open={isFilterDialogOpen}
        onOpenChange={setIsFilterDialogOpen}
        currentFilters={filters}
        onApplyFilters={handleApplyFilters}
      />
    </div>
  )
}
