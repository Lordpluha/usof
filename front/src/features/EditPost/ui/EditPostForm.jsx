import { useCategories } from '@features/CreatePost'
import { createPostSchema } from '@features/CreatePost/lib/create-post.schema'
import { zodResolver } from '@hookform/resolvers/zod'
import { Badge, Button, Input, Label, MdxEditor, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Separator, Skeleton } from '@shared/ui'
import {
  FileText,
  Loader2,
  Save,
  Tag,
  X
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useEditPost, useUpdatePost } from '../hooks'

export const EditPostForm = ({ postId, onSuccess, className = "" }) => {
  const [selectedCategories, setSelectedCategories] = useState([])
  const mdxEditorRef = useRef(null)
  const { data: post, isLoading: isLoadingPost } = useEditPost(postId)
  const { data: categories, isLoading: isLoadingCategories } = useCategories()
  const updatePostMutation = useUpdatePost()

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isValid, isDirty },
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

  // Инициализация формы данными поста
  useEffect(() => {
    if (post) {
      // Преобразуем статус из ACTIVE -> active
      const normalizedStatus = post.status ? post.status.toLowerCase() : 'active'

      // Полная перезагрузка формы со всеми значениями
      reset({
        title: post.title || '',
        content: post.content || '',
        status: normalizedStatus,
        categories: post.categories || []
      })

      // Получаем категории поста (массив ID)
      const postCategoryIds = (post.categories || []).map(id => Number(id))
      setSelectedCategories(postCategoryIds)

      // Принудительно обновляем MDX Editor через ref с небольшой задержкой
      // чтобы компонент успел отрендериться
      if (post.content) {
        setTimeout(() => {
          if (mdxEditorRef.current) {
            try {
              mdxEditorRef.current.setMarkdown(post.content)
            } catch {
              console.warn('MDX Editor setMarkdown not available, using key-based re-render')
            }
          }
        }, 100)
      }
    }
  }, [post, reset])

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
      // Преобразуем статус обратно в верхний регистр для API
      const payload = {
        ...data,
        status: data.status ? data.status.toUpperCase() : 'ACTIVE'
      }
      await updatePostMutation.mutateAsync({ postId, data: payload })
      toast.success('Post successfully updated!')
      onSuccess?.()
    } catch (error) {
      toast.error(error.message || 'Error updating post')
    }
  }

  const getCategoryById = (id) => {
    return categories?.find(cat => cat.id === id)
  }

  if (isLoadingPost) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-32 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Post not found</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={`space-y-6 ${className}`}>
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
          render={({ field }) => {
            const contentKey = field.value ? `content-${field.value.length}-${post?.id}` : 'empty'
            return (
              <MdxEditor
                ref={mdxEditorRef}
                key={contentKey}
                markdown={field.value || ''}
                onChange={field.onChange}
                placeholder="Write your post content using Markdown..."
                className={errors.content ? 'border-destructive' : ''}
              />
            )
          }}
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
                : "Select category"
            } />
          </SelectTrigger>
          <SelectContent>
            {categories?.map((category) => (
              <SelectItem
                key={category.id}
                value={category.id.toString()}
                disabled={selectedCategories.includes(category.id)}
              >
                {category.title}
              </SelectItem>
            ))}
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
            Select at least one category for your post
          </p>
        )}

        {errors.categories && (
          <p className="text-sm text-destructive">{errors.categories.message}</p>
        )}
      </div>

      {/* Status */}
      <div className="space-y-2">
        <Label htmlFor="status">Post status</Label>
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Select onValueChange={field.onChange} value={field.value}>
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

      {/* Кнопка отправки */}
      <div className="flex justify-end gap-3">
        <Button
          type="submit"
          disabled={updatePostMutation.isPending || !isValid || !isDirty}
          size="lg"
        >
          {updatePostMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save changes
            </>
          )}
        </Button>
      </div>
    </form>
  )
}