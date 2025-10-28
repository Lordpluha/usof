import { useCreateCategory } from "@entities/Category"
import { Button, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, Input, Label, Textarea } from "@shared/ui"
import { useState } from "react"
import { toast } from "sonner"

export const CreateCategoryDialog = ({ open, onOpenChange }) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const createCategoryMutation = useCreateCategory()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!title.trim()) {
      toast.error('Category title is required')
      return
    }

    try {
      await createCategoryMutation.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined
      })

      toast.success('Category created successfully!')
      setTitle('')
      setDescription('')
      onOpenChange(false)
    } catch (error) {
      toast.error(error.message || 'Error creating category')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Category</DialogTitle>
          <DialogDescription>
            Add a new category to organize posts
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter category title"
              disabled={createCategoryMutation.isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter category description"
              disabled={createCategoryMutation.isPending}
              rows={3}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createCategoryMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createCategoryMutation.isPending}
            >
              {createCategoryMutation.isPending ? 'Creating...' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}