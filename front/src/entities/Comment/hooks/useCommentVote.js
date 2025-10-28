import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CommentApi } from '../api'

/**
 * Хук для голосования за комментарий
 */
export const useCommentVote = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ commentId, type, isRemoving = false }) => {
      if (isRemoving) {
        return CommentApi.removeVote(commentId)
      } else {
        return CommentApi.setVote(commentId, type)
      }
    },
    onSuccess: async (data, variables) => {
      // Получаем данные комментария для определения post_id и parent_comment_id
      const commentData = await CommentApi.getById(variables.commentId).catch(() => null)

      // Немедленно перезагружаем кэш комментариев поста
      if (commentData?.post_id) {
        await queryClient.refetchQueries({ queryKey: ['posts', commentData.post_id, 'comments'] })
      }

      // Если это reply, обновляем кэш replies родительского комментария
      if (commentData?.parent_comment_id) {
        await queryClient.refetchQueries({ queryKey: ['comment-replies', commentData.parent_comment_id] })
      }

      // Обновляем кэш самого комментария
      queryClient.invalidateQueries({ queryKey: ['comments', variables.commentId] })
    },
  })
}