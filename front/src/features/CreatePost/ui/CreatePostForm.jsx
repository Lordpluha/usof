import { zodResolver } from '@hookform/resolvers/zod'
import { Badge, Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, Input, Label, MdxEditor, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Separator } from '@shared/ui'
import {
    BookOpen,
    FileText,
    Loader2,
    Plus,
    Send,
    Tag,
    X
} from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useCategories, useCreatePost } from '../hooks/useCreatePost'
import { createPostSchema } from '../lib/create-post.schema'

export const CreatePostDialog = ({ open, onOpenChange, onSuccess }) => {
  const [selectedCategories, setSelectedCategories] = useState([])
  const createPostMutation = useCreatePost()
  const { data: categories, isLoading: isLoadingCategories, error: categoriesError } = useCategories()

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isValid },
    watch
  } = useForm({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      title: '',
      content: '',
      status: 'active',
      categories: []
    }
  })

  const watchedContent = watch('content', '')
  const contentLength = watchedContent.length

  const handleCategorySelect = (categoryId) => {
    const numericCategoryId = parseInt(categoryId)
    if (!selectedCategories.includes(numericCategoryId)) {
      const newCategories = [...selectedCategories, numericCategoryId]
      setSelectedCategories(newCategories)
      setValue('categories', newCategories)
    }
  }

  const handleCategoryRemove = (categoryId) => {
    const newCategories = selectedCategories.filter(id => id !== categoryId)
    setSelectedCategories(newCategories)
    setValue('categories', newCategories)
  }

  const onSubmit = async (data) => {
    try {
      await createPostMutation.mutateAsync(data)
      toast.success('Post created successfully!')
      reset()
      setSelectedCategories([])
      setValue('categories', [])
      onSuccess?.()
      onOpenChange(false)
    } catch (error) {
      toast.error(error.message || 'Error creating post')
    }
  }

  const handleClose = () => {
    reset()
    setSelectedCategories([])
    setValue('categories', [])
    onOpenChange(false)
  }

  const getCategoryById = (id) => {
    return categories?.find(cat => cat.id === id)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Create new post
          </DialogTitle>
          <DialogDescription>
            Share your knowledge and ideas by creating a new post
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 overflow-y-auto pr-2">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Title
            </Label>
            <Input
              id="title"
              placeholder="Enter post title..."
              {...register('title')}
              className={errors.title ? 'border-destructive' : ''}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Content */}
          <div className="space-y-2">
            <Label htmlFor="content" className="flex items-center gap-2 justify-between">
              <span className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Content (Markdown)
              </span>
              <span className="text-xs text-muted-foreground">
                {contentLength}/50000
              </span>
            </Label>
            <Controller
              name="content"
              control={control}
              render={({ field }) => (
                <MdxEditor
                  markdown={field.value || ''}
                  onChange={field.onChange}
                  placeholder="Write your post content using Markdown..."
                  className={errors.content ? 'border-destructive' : ''}
                />
              )}
            />
            {errors.content && (
              <p className="text-sm text-destructive">{errors.content.message}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Use Markdown formatting for rich text. Supports headings, lists, links, bold, italic, and more.
            </p>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Categories
            </Label>

            {/* Выбор категории */}
            <Select onValueChange={handleCategorySelect} disabled={isLoadingCategories}>
              <SelectTrigger>
                <SelectValue placeholder={
                  isLoadingCategories
                    ? "Loading categories..."
                    : categoriesError
                    ? "Loading Error categories"
                    : "Select category"
                } />
              </SelectTrigger>
              <SelectContent>
                {categoriesError ? (
                  <div className="p-2 text-sm text-destructive">
                    Loading Error categories: {categoriesError.message}
                  </div>
                ) : categories?.length > 0 ? (
                  categories.map((category) => (
                    <SelectItem
                      key={category.id}
                      value={category.id.toString()}
                      disabled={selectedCategories.includes(category.id)}
                    >
                      {category.title}
                    </SelectItem>
                  ))
                ) : (
                  !isLoadingCategories && (
                    <div className="p-2 text-sm text-muted-foreground">
                      Categories not found
                    </div>
                  )
                )}
              </SelectContent>
            </Select>

            {/* Выбранные категории */}
            {selectedCategories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedCategories.map((categoryId) => {
                  const category = getCategoryById(categoryId)
                  return (
                    <Badge key={categoryId} variant="secondary" className="flex items-center gap-1">
                      {category?.title || `Category ${categoryId}`}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="p-0 w-4 h-4 hover:bg-transparent"
                        onClick={() => handleCategoryRemove(categoryId)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  )
                })}
              </div>
            )}

            {selectedCategories.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Please select at least one category for your post
              </p>
            )}

            {errors.categories && (
              <p className="text-sm text-destructive">{errors.categories.message}</p>
            )}
          </div>

          {/* Статус */}
          <div className="space-y-2">
            <Label htmlFor="status">Post status</Label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <Separator />

          {/* Кнопки */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={createPostMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createPostMutation.isPending || !isValid}
            >
              {createPostMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Create post
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export const CreatePostButton = ({ className = "", children }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  return (
    <>
      <Button
        onClick={() => setIsDialogOpen(true)}
        className={className}
      >
        {children || (
          <>
            <Plus className="h-4 w-4 mr-2" />
            Create post
          </>
        )}
      </Button>
      <CreatePostDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSuccess={() => {
          // Дополнительная логика после успешного создания
        }}
      />
    </>
  )
}