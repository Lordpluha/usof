import { ROUTES } from '@app/routes'
import { EditPostForm, useDeletePost } from '@features/EditPost'
import { Alert, AlertDescription, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@shared/ui'
import { ArrowLeft, Info, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'

export const EditPostPage = () => {
  const { postId } = useParams()
  const navigate = useNavigate()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const deletePostMutation = useDeletePost()

  const handleSuccess = () => {
    navigate(`/posts/${postId}`)
  }

  const handleDelete = () => {
    setShowDeleteDialog(true)
  }

  const confirmDelete = async () => {
    try {
      await deletePostMutation.mutateAsync(postId)
      toast.success('Post deleted successfully')
      navigate(ROUTES.POSTS.INDEX)
    } catch (error) {
      toast.error(error.message || 'Error deleting post')
    }
    setShowDeleteDialog(false)
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl">
      <div className="space-y-6">
        {/* Header with actions */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="shrink-0"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <Pencil className="h-7 w-7 text-primary" />
                Edit Post
              </h1>
              <p className="text-muted-foreground mt-1">
                Update your post content and settings
              </p>
            </div>
          </div>

          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deletePostMutation.isPending}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Post
          </Button>
        </div>

        {/* Edit post form */}
        <Card>
          <CardHeader>
            <CardTitle>Post Details</CardTitle>
            <CardDescription>
              Edit the content, categories, and settings of your post.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EditPostForm postId={postId} onSuccess={handleSuccess} />
          </CardContent>
        </Card>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Post?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. The post and all its comments will be permanently deleted.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={deletePostMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deletePostMutation.isPending}
            >
              {deletePostMutation.isPending ? 'Deleting...' : 'Delete Post'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
