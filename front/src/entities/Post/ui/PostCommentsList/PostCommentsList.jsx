import { useCommentVote, useDeleteComment } from '@entities/Comment'
import { useAuth } from '@features/Auth'
import { Button, Card, CardContent } from '@shared/ui'
import {
    MessageSquare
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { PostCommentForm } from './PostCommentForm'
import { PostCommentItem } from './PostCommentItem'
import { PostCommentSkeleton } from './PostCommentSkeleton'

export const PostCommentsList = ({ postId, comments, isLoading, error }) => {
  const { user } = useAuth()
  const [showForm, setShowForm] = useState(false)
  const voteCommentMutation = useCommentVote()
  const { mutateAsync: deleteComment } = useDeleteComment()

  const handleVote = async ({ commentId, type, isRemoving }) => {
    if (!user) {
      toast.error('Войдите в систему, чтобы голосовать')
      return
    }

    try {
      await voteCommentMutation.mutateAsync({
        commentId,
        type: isRemoving ? null : type
      })
      toast.success(
        isRemoving
          ? 'Vote removed'
          : `${type === 'LIKE' ? 'Like' : 'Dislike'} setted`
      )
    } catch (error) {
      toast.error(error.message || 'Error voting')
    }
  }

  const handleDelete = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) {
      return
    }

    try {
      await deleteComment(commentId)
      toast.success('Comment deleted!')
    } catch (error) {
      toast.error(error.message || 'Error deleting comment')
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="h-5 w-5" />
          <h3 className="font-semibold">Comments</h3>
        </div>
        {[...Array(3)].map((_, i) => (
          <PostCommentSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare className="h-5 w-5" />
          <h3 className="font-semibold">Comments</h3>
        </div>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-muted-foreground">
              Error loading comments
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const commentsArray = Array.isArray(comments) ? comments : comments?.comments || []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          <h3 className="font-semibold">
            Comments ({commentsArray.length})
          </h3>
        </div>
        {user && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Hide form' : 'Add Comment'}
          </Button>
        )}
      </div>

      {showForm && user && (
        <PostCommentForm
          postId={postId}
          onSuccess={() => setShowForm(false)}
        />
      )}

      {commentsArray.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h4 className="font-semibold mb-2">No comments yet</h4>
            <p className="text-muted-foreground mb-4">
              Be the first to comment on this post
            </p>
            {user && !showForm && (
              <Button onClick={() => setShowForm(true)}>
                Add Comment
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {commentsArray.map((comment) => (
            <PostCommentItem
              key={comment.id}
              comment={comment}
              onVote={handleVote}
              onDelete={handleDelete}
              postId={postId}
            />
          ))}
        </div>
      )}
    </div>
  )
}
