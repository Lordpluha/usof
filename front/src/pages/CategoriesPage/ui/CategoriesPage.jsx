import { ROUTES } from '@app/routes'
import { useCategories } from '@entities/Category'
import { useAuth } from '@features/Auth'
import { Button, Card, CardContent, Input, Skeleton, Tabs, TabsContent, TabsList, TabsTrigger } from '@shared/ui'
import { ArrowLeft, Plus, Search, Users } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { CategoriesSkeleton } from './CategoriesSkeleton'
import { CategoryCard } from './CategoryCard'
import { CategoryPosts } from './CategoryPosts'
import { CreateCategoryDialog } from './CreateCategoryDialog'

export const CategoriesPage = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [selectedCategoryId, setSelectedCategoryId] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const { data: categories, isLoading, error } = useCategories()

  const filteredCategories = categories?.filter(category =>
    category.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  const selectedCategory = categories?.find(cat => cat.id === selectedCategoryId)

  const isAdmin = user?.role === 'admin'

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-10 w-32" />
          </div>
          <CategoriesSkeleton />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-semibold mb-2">Loading Error</h2>
            <p className="text-muted-foreground mb-4">
              Failed to load categories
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

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="space-y-6">
        {/* Title и действия */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Categories</h1>
              <p className="text-muted-foreground">
                Total categories: {categories?.length || 0}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              Quick Create
            </Button>
            <Button onClick={() => navigate(ROUTES.CATEGORIES.NEW)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Category
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Контент */}
        <Tabs value={selectedCategoryId ? 'posts' : 'categories'} className="space-y-6">
          <TabsList>
            <TabsTrigger value="categories">All Categories</TabsTrigger>
            {selectedCategoryId && (
              <TabsTrigger value="posts">
                Category Posts
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="categories" className="space-y-6">
            {filteredCategories.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredCategories.map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    onSelect={setSelectedCategoryId}
                    isSelected={selectedCategoryId === category.id}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {searchTerm ? 'Categories not found' : 'No Categories'}
                  </h3>
                  <p className="text-muted-foreground">
                    {searchTerm
                      ? 'Try changing your search criteria'
                      : 'No categories created yet'
                    }
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {selectedCategoryId && (
            <TabsContent value="posts" className="space-y-6">
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  onClick={() => setSelectedCategoryId(null)}
                >
                  ← Back to Categories
                </Button>
              </div>
              <CategoryPosts
                categoryId={selectedCategoryId}
                category={selectedCategory}
              />
            </TabsContent>
          )}
        </Tabs>

        {/* Диалог создания категории */}
        <CreateCategoryDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
        />
      </div>
    </div>
  )
}