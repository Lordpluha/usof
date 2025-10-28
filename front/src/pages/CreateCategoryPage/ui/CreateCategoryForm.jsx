import { ROUTES } from '@app/routes'
import { useCreateCategory } from '@entities/Category'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button, Input, Label, Textarea } from '@shared/ui'
import { ArrowLeft, Loader2, Save } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { z } from 'zod'

const createCategorySchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be less than 100 characters'),
  description: z
    .string()
    .max(500, 'Description must be less than 500 characters')
    .optional()
    .or(z.literal(''))
})

export const CreateCategoryForm = ({ onSuccess }) => {
  const navigate = useNavigate()
  const createCategoryMutation = useCreateCategory()

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch
  } = useForm({
    resolver: zodResolver(createCategorySchema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      description: ''
    }
  })

  const watchedTitle = watch('title', '')
  const watchedDescription = watch('description', '')

  const onSubmit = async (data) => {
    try {
      const category = await createCategoryMutation.mutateAsync({
        title: data.title.trim(),
        description: data.description?.trim() || undefined
      })

      toast.success('Category created successfully!')
      onSuccess?.(category)
    } catch (error) {
      toast.error(error.message || 'Error creating category')
    }
  }

  const handleCancel = () => {
    navigate(ROUTES.CATEGORIES.INDEX)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title" className="flex items-center gap-2">
          Category Title
          <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          placeholder="Enter category title..."
          disabled={createCategoryMutation.isPending}
          {...register('title')}
        />
        <div className="flex justify-between text-xs">
          {errors.title && (
            <p className="text-destructive">{errors.title.message}</p>
          )}
          <p className="text-muted-foreground ml-auto">
            {watchedTitle.length}/100 characters
          </p>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">
          Description
          <span className="text-muted-foreground text-xs ml-2">(Optional)</span>
        </Label>
        <Textarea
          id="description"
          placeholder="Enter category description..."
          disabled={createCategoryMutation.isPending}
          rows={4}
          {...register('description')}
        />
        <div className="flex justify-between text-xs">
          {errors.description && (
            <p className="text-destructive">{errors.description.message}</p>
          )}
          <p className="text-muted-foreground ml-auto">
            {watchedDescription.length}/500 characters
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={handleCancel}
          disabled={createCategoryMutation.isPending}
          className="flex-1"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!isValid || createCategoryMutation.isPending}
          className="flex-1"
        >
          {createCategoryMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Create Category
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
